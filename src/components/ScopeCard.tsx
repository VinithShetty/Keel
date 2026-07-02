"use client";

import { Target } from "lucide-react";
import { SectionCard } from "./SectionCard";
import type { ScopeResult } from "@/lib/schemas";

function Bucket({
  label,
  items,
  variant,
}: {
  label: string;
  items: Array<{ feature: string; detail: string }>;
  variant: "now" | "later" | "not";
}) {
  const badgeStyles = {
    now: "bg-scope-light text-scope font-semibold",
    later: "bg-canvas text-muted",
    not: "bg-canvas text-muted/70",
  };

  return (
    <div>
      <span
        className={`mb-2.5 inline-block rounded-md px-2 py-0.5 text-[12px] font-semibold uppercase tracking-wide ${badgeStyles[variant]}`}
      >
        {label}
      </span>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="text-[14px] leading-relaxed">
            <span className="font-medium text-ink">{item.feature}</span>
            <span className="text-muted"> — {item.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScopeCard({
  data,
  status,
  error,
  onRegenerate,
}: {
  data: ScopeResult | null;
  status: "idle" | "generating" | "success" | "error";
  error?: string | null;
  onRegenerate: () => void;
}) {
  return (
    <SectionCard
      section="scope"
      icon={<Target className="h-[18px] w-[18px]" />}
      status={status}
      error={error}
      onRegenerate={onRegenerate}
    >
      {data && (
        <div className="space-y-5">
          <div>
            <p className="text-[15px] font-medium leading-snug text-ink">
              {data.summary}
            </p>
            <p className="mt-1.5 text-[13px] text-muted">
              <span className="font-mono text-[12px] uppercase tracking-wide text-scope">
                Hypothesis
              </span>{" "}
              — {data.hypothesis}
            </p>
          </div>

          <div className="space-y-5">
            <Bucket label="Build now" items={data.buildNow} variant="now" />
            <Bucket label="Do later" items={data.doLater} variant="later" />
            <Bucket label="Not now" items={data.notNow} variant="not" />
          </div>
        </div>
      )}
    </SectionCard>
  );
}
