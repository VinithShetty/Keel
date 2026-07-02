import type { Section, Platform } from "./schemas";

export const SYSTEM_PROMPT = `You are a seasoned fractional CTO and product advisor who helps startup founders scope MVPs. You give concrete, opinionated, realistic guidance specific to the product described — never generic filler or placeholder text. Prioritize ruthlessly: an MVP exists to validate the core hypothesis with the least possible build. Prefer boring, proven, well-documented tools. Be honest about timelines and risks rather than optimistic.`;

export function buildUserPrompt(
  idea: string,
  platform: Platform,
  constraints: string,
  section: Section
): string {
  const platformLabel =
    platform === "not-sure" ? "undecided" : platform;

  const base = `Product idea: "${idea}"
Target platform: ${platformLabel}${constraints ? `\nConstraints: ${constraints}` : ""}`;

  const sectionInstructions: Record<Section, string> = {
    scope: `${base}

Generate a ruthless MVP scope breakdown for this specific product. The summary must describe THIS product, not a generic MVP. The hypothesis must be the single question this MVP answers. Every feature in buildNow, doLater, and notNow must be specific to this idea — name actual capabilities, not abstract categories. buildNow should have 4-6 items, doLater 3-5, notNow 3-4.`,

    stack: `${base}

Recommend a concrete, production-ready tech stack for this specific product. For each layer (Frontend, Backend, Database, Auth, Hosting/Infra, Key Services), name the exact tool or framework and explain in one sentence why it fits this product's needs. Prefer boring, proven, well-documented choices. The note field should identify the single riskiest technical piece that should be prototyped first and explain why.`,

    timeline: `${base}

Create a realistic phased build timeline for this specific MVP. Be honest rather than optimistic. The totalEstimate should be a range (e.g. "8-10 weeks"). The assumes field states the key working assumption (team size, hours/week). Each phase should have a clear name, realistic duration, a one-sentence goal, and 3-5 concrete deliverables specific to this product. Aim for 4-5 sequential phases from setup through launch.`,

    risks: `${base}

Identify 5-6 concrete risks for this specific product across technical, product, market, legal, and team dimensions. Surface the non-obvious risks — not just "might run out of money." Every risk must be specific to this idea, and every mitigation must be a concrete action, not "monitor closely." Sort by severity (High first, then Medium, then Low).`,
  };

  return sectionInstructions[section];
}

export const TOOL_DEFINITIONS: Record<Section, {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}> = {
  scope: {
    name: "generate_scope",
    description:
      "Generate a ruthless MVP scope breakdown with build priorities",
    input_schema: {
      type: "object",
      properties: {
        summary: {
          type: "string",
          description: "One-sentence MVP summary specific to this product",
        },
        hypothesis: {
          type: "string",
          description:
            "The single core hypothesis this MVP exists to test",
        },
        buildNow: {
          type: "array",
          description: "4-6 features that must be in the MVP",
          items: {
            type: "object",
            properties: {
              feature: { type: "string", description: "Feature name" },
              detail: {
                type: "string",
                description: "Why it is essential for the MVP",
              },
            },
            required: ["feature", "detail"],
          },
        },
        doLater: {
          type: "array",
          description: "3-5 features to build after MVP validation",
          items: {
            type: "object",
            properties: {
              feature: { type: "string" },
              detail: { type: "string" },
            },
            required: ["feature", "detail"],
          },
        },
        notNow: {
          type: "array",
          description: "3-4 features to explicitly exclude",
          items: {
            type: "object",
            properties: {
              feature: { type: "string" },
              detail: { type: "string" },
            },
            required: ["feature", "detail"],
          },
        },
      },
      required: ["summary", "hypothesis", "buildNow", "doLater", "notNow"],
    },
  },

  stack: {
    name: "generate_stack",
    description:
      "Recommend a concrete production-ready tech stack per layer",
    input_schema: {
      type: "object",
      properties: {
        stack: {
          type: "array",
          description:
            "One row per layer: Frontend, Backend, Database, Auth, Hosting/Infra, Key Services",
          items: {
            type: "object",
            properties: {
              layer: { type: "string", description: "Layer name" },
              choice: {
                type: "string",
                description: "Specific tool or framework",
              },
              why: {
                type: "string",
                description: "One-line rationale for this product",
              },
            },
            required: ["layer", "choice", "why"],
          },
        },
        note: {
          type: "string",
          description:
            "The single riskiest piece to prototype first and why",
        },
      },
      required: ["stack", "note"],
    },
  },

  timeline: {
    name: "generate_timeline",
    description:
      "Create a realistic phased build timeline from setup to launch",
    input_schema: {
      type: "object",
      properties: {
        totalEstimate: {
          type: "string",
          description: "Total time estimate as a range",
        },
        assumes: {
          type: "string",
          description: "Key working assumption (team size, hours/week)",
        },
        phases: {
          type: "array",
          description: "4-5 sequential build phases",
          items: {
            type: "object",
            properties: {
              name: { type: "string", description: "Phase name" },
              duration: { type: "string", description: "e.g. 1-2 weeks" },
              goal: {
                type: "string",
                description: "One-sentence phase goal",
              },
              deliverables: {
                type: "array",
                items: { type: "string" },
                description: "3-5 concrete deliverables",
              },
            },
            required: ["name", "duration", "goal", "deliverables"],
          },
        },
      },
      required: ["totalEstimate", "assumes", "phases"],
    },
  },

  risks: {
    name: "generate_risks",
    description:
      "Identify concrete risks ranked by severity with mitigations",
    input_schema: {
      type: "object",
      properties: {
        risks: {
          type: "array",
          description:
            "5-6 risks sorted by severity (High first), across technical/product/market/legal/team",
          items: {
            type: "object",
            properties: {
              area: {
                type: "string",
                description:
                  "Risk area: Technical, Product, Market, Legal, or Team",
              },
              risk: {
                type: "string",
                description: "The specific risk for this product",
              },
              severity: {
                type: "string",
                enum: ["High", "Medium", "Low"],
              },
              mitigation: {
                type: "string",
                description: "Concrete action to mitigate, not 'monitor'",
              },
            },
            required: ["area", "risk", "severity", "mitigation"],
          },
        },
      },
      required: ["risks"],
    },
  },
};
