import { z } from "zod";

export const scopeSchema = z.object({
  summary: z.string(),
  hypothesis: z.string(),
  buildNow: z.array(z.object({ feature: z.string(), detail: z.string() })),
  doLater: z.array(z.object({ feature: z.string(), detail: z.string() })),
  notNow: z.array(z.object({ feature: z.string(), detail: z.string() })),
});

export const stackSchema = z.object({
  stack: z.array(
    z.object({ layer: z.string(), choice: z.string(), why: z.string() })
  ),
  note: z.string(),
});

export const timelineSchema = z.object({
  totalEstimate: z.string(),
  assumes: z.string(),
  phases: z.array(
    z.object({
      name: z.string(),
      duration: z.string(),
      goal: z.string(),
      deliverables: z.array(z.string()),
    })
  ),
});

export const risksSchema = z.object({
  risks: z.array(
    z.object({
      area: z.string(),
      risk: z.string(),
      severity: z.enum(["High", "Medium", "Low"]),
      mitigation: z.string(),
    })
  ),
});

export const inputSchema = z.object({
  idea: z.string().min(1).max(1500),
  platform: z.enum(["web", "mobile", "both", "not-sure"]),
  constraints: z.string().max(500).optional().default(""),
  section: z.enum(["scope", "stack", "timeline", "risks"]),
});

export type ScopeResult = z.infer<typeof scopeSchema>;
export type StackResult = z.infer<typeof stackSchema>;
export type TimelineResult = z.infer<typeof timelineSchema>;
export type RisksResult = z.infer<typeof risksSchema>;
export type Section = z.infer<typeof inputSchema>["section"];
export type Platform = z.infer<typeof inputSchema>["platform"];

export const sectionSchemas = {
  scope: scopeSchema,
  stack: stackSchema,
  timeline: timelineSchema,
  risks: risksSchema,
} as const;
