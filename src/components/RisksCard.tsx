"use client";

import { ShieldAlert } from "lucide-react";
import { SectionCard } from "./SectionCard";
import type { RisksResult } from "@/lib/schemas";

const severityStyles: Record<string, { badge: string; dot: string }> = {
  High: {
    badge:
      "bg-severity-high-bg text-severity-high border border-severity-high/20",
    dot: "bg-severity-high",
  },
  Medium: {
    badge:
      "bg-severity-medium-bg text-severity-medium border border-severity-medium/20",
    dot: "bg-severity-medium",
  },
  Low: {
    badge:
      "bg-severity-low-bg text-severity-low border border-severity-low/20",
    dot: "bg-severity-low",
  },
};

export function RisksCard({
  data,
  status,
  error,
  onRegenerate,
}: {
  data: RisksResult | null;
  status: "idle" | "generating" | "success" | "error";
  error?: string | null;
  onRegenerate: () => void;
}) {
  return (
    <SectionCard
      section="risks"
      icon={<ShieldAlert className="h-[18px] w-[18px]" />}
      status={status}
      error={error}
      onRegenerate={onRegenerate}
    >
      {data && (
        <div className="space-y-3">
          {data.risks.map((risk, i) => {
            const style = severityStyles[risk.severity] ?? severityStyles.Medium;
            return (
              <div
                key={i}
                className="rounded-lg border border-border/60 bg-canvas p-3.5"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${style.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {risk.severity}
                  </span>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-muted">
                    {risk.area}
                  </span>
                </div>
                <p className="text-[14px] font-medium leading-snug text-ink">
                  {risk.risk}
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink/70">Mitigation:</span>{" "}
                  {risk.mitigation}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
