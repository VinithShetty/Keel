"use client";

import { Clock } from "lucide-react";
import { SectionCard } from "./SectionCard";
import type { TimelineResult } from "@/lib/schemas";

export function TimelineCard({
  data,
  status,
  error,
  onRegenerate,
}: {
  data: TimelineResult | null;
  status: "idle" | "generating" | "success" | "error";
  error?: string | null;
  onRegenerate: () => void;
}) {
  return (
    <SectionCard
      section="timeline"
      icon={<Clock className="h-[18px] w-[18px]" />}
      status={status}
      error={error}
      onRegenerate={onRegenerate}
    >
      {data && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
            <p>
              <span className="font-mono text-[12px] font-semibold uppercase tracking-wide text-timeline">
                Estimate
              </span>{" "}
              <span className="font-medium text-ink">
                {data.totalEstimate}
              </span>
            </p>
            <p>
              <span className="font-mono text-[12px] font-semibold uppercase tracking-wide text-timeline">
                Assumes
              </span>{" "}
              <span className="text-muted">{data.assumes}</span>
            </p>
          </div>

          <div className="relative space-y-0">
            <div className="absolute left-[17px] top-4 bottom-4 w-px bg-border" />

            {data.phases.map((phase, i) => (
              <div key={i} className="relative flex gap-4 py-3 first:pt-0 last:pb-0">
                <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-timeline bg-card font-mono text-[13px] font-bold text-timeline">
                  {i + 1}
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h4 className="font-display text-[14px] font-semibold text-ink">
                      {phase.name}
                    </h4>
                    <span className="rounded-md bg-timeline-light px-2 py-0.5 font-mono text-[11px] font-semibold text-timeline">
                      {phase.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-muted">{phase.goal}</p>
                  <ul className="mt-2 space-y-1">
                    {phase.deliverables.map((d, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-2 text-[13px] text-ink"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-timeline/40" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
