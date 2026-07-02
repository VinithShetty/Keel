"use client";

import { Layers } from "lucide-react";
import { SectionCard } from "./SectionCard";
import type { StackResult } from "@/lib/schemas";

export function StackCard({
  data,
  status,
  error,
  onRegenerate,
}: {
  data: StackResult | null;
  status: "idle" | "generating" | "success" | "error";
  error?: string | null;
  onRegenerate: () => void;
}) {
  return (
    <SectionCard
      section="stack"
      icon={<Layers className="h-[18px] w-[18px]" />}
      status={status}
      error={error}
      onRegenerate={onRegenerate}
    >
      {data && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-2 pr-4 font-mono text-[12px] font-semibold uppercase tracking-wide text-muted">
                    Layer
                  </th>
                  <th className="pb-2 pr-4 font-mono text-[12px] font-semibold uppercase tracking-wide text-muted">
                    Choice
                  </th>
                  <th className="pb-2 font-mono text-[12px] font-semibold uppercase tracking-wide text-muted">
                    Why
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.stack.map((row, i) => (
                  <tr key={i} className="border-b border-border/50 last:border-0">
                    <td className="py-2.5 pr-4 font-mono text-[13px] font-medium text-stack whitespace-nowrap">
                      {row.layer}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-ink whitespace-nowrap">
                      {row.choice}
                    </td>
                    <td className="py-2.5 text-muted">{row.why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-stack/20 bg-stack-light p-3.5">
            <p className="text-[13px]">
              <span className="font-mono text-[12px] font-semibold uppercase tracking-wide text-stack">
                De-risk first
              </span>{" "}
              <span className="text-muted">— {data.note}</span>
            </p>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
