import Groq from "groq-sdk";
import { inputSchema, sectionSchemas, type Section } from "@/lib/schemas";
import {
  SYSTEM_PROMPT,
  buildUserPrompt,
  TOOL_DEFINITIONS,
} from "@/lib/prompts";

const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

function getClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not configured — get a free key at console.groq.com"
    );
  }
  return new Groq({ apiKey });
}

async function callModel(
  client: Groq,
  section: Section,
  idea: string,
  platform: "web" | "mobile" | "both" | "not-sure",
  constraints: string
): Promise<unknown> {
  const tool = TOOL_DEFINITIONS[section];
  const userPrompt = buildUserPrompt(idea, platform, constraints, section);

  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 4096,
    temperature: 0.6,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    tools: [
      {
        type: "function" as const,
        function: {
          name: tool.name,
          description: tool.description,
          parameters: tool.input_schema as Groq.FunctionDefinition["parameters"],
        },
      },
    ],
    tool_choice: {
      type: "function" as const,
      function: { name: tool.name },
    },
  });

  const toolCall = response.choices[0]?.message?.tool_calls?.[0];

  if (!toolCall) {
    const text = response.choices[0]?.message?.content;
    if (text) {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Model did not return structured output");
  }

  return JSON.parse(toolCall.function.arguments);
}

async function generateWithRetry(
  client: Groq,
  section: Section,
  idea: string,
  platform: "web" | "mobile" | "both" | "not-sure",
  constraints: string
): Promise<unknown> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await callModel(client, section, idea, platform, constraints);
      const schema = sectionSchemas[section];
      const parsed = schema.safeParse(raw);
      if (parsed.success) return parsed.data;
      if (attempt === 1) throw new Error("Output validation failed");
    } catch (err) {
      if (attempt === 1) throw err;
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("rate_limit") || msg.includes("429")) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }
  throw new Error("Generation failed after retries");
}

export async function POST(request: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function send(event: string, data: unknown) {
        controller.enqueue(
          encoder.encode(
            `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
          )
        );
      }

      try {
        const body = await request.json();
        const input = inputSchema.safeParse(body);

        if (!input.success) {
          send("error", {
            message: "Invalid input",
            code: "VALIDATION_ERROR",
          });
          controller.close();
          return;
        }

        const { idea, platform, constraints, section } = input.data;

        send("status", { status: "generating", section });

        const client = getClient();
        const result = await generateWithRetry(
          client,
          section,
          idea,
          platform,
          constraints
        );

        send("result", { section, data: result });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Generation failed";

        let code = "GENERATION_FAILED";
        if (message.includes("GROQ_API_KEY")) code = "API_KEY_MISSING";
        if (message.includes("rate_limit") || message.includes("429"))
          code = "RATE_LIMITED";
        if (message.includes("overloaded") || message.includes("503"))
          code = "OVERLOADED";

        send("error", { message, code });
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
