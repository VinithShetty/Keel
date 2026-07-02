"use client";

import { Download } from "lucide-react";
import { exportToMarkdown, downloadMarkdown } from "@/lib/export";
import type {
  ScopeResult,
  StackResult,
  TimelineResult,
  RisksResult,
} from "@/lib/schemas";

export function ExportButton({
  idea,
  platform,
  constraints,
  scope,
  stack,
  timeline,
  risks,
}: {
  idea: string;
  platform: string;
  constraints: string;
  scope: ScopeResult | null;
  stack: StackResult | null;
  timeline: TimelineResult | null;
  risks: RisksResult | null;
}) {
  const hasAny = scope || stack || timeline || risks;
  if (!hasAny) return null;

  return (
    <div className="no-print flex justify-end">
      <button
        onClick={() => {
          const md = exportToMarkdown(
            idea,
            platform,
            constraints,
            scope,
            stack,
            timeline,
            risks
          );
          const date = new Date().toISOString().slice(0, 10);
          downloadMarkdown(md, `keel-plan-${date}.md`);
        }}
        className="flex h-9 items-center gap-2 rounded-lg border border-border px-3.5 text-[13px] font-medium text-muted transition-colors hover:bg-card-hover hover:text-ink"
      >
        <Download className="h-3.5 w-3.5" />
        Export Markdown
      </button>
    </div>
  );
}
