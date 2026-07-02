"use client";

import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { RefreshCw, AlertCircle } from "lucide-react";
import type { Section } from "@/lib/schemas";

const sectionMeta: Record<
  Section,
  { label: string; subtitle: string; railClass: string }
> = {
  scope: {
    label: "Scope",
    subtitle: "What to build, defer, and skip",
    railClass: "bg-scope",
  },
  stack: {
    label: "Stack",
    subtitle: "Proven tools for each layer",
    railClass: "bg-stack",
  },
  timeline: {
    label: "Timeline",
    subtitle: "Realistic phased plan",
    railClass: "bg-timeline",
  },
  risks: {
    label: "Risks",
    subtitle: "Ranked threats and mitigations",
    railClass: "bg-risks",
  },
};

function Skeleton({ section }: { section: Section }) {
  const widths = ["w-3/4", "w-full", "w-5/6", "w-2/3", "w-4/5"];
  return (
    <div className="space-y-3 py-1" role="status" aria-label={`Generating ${section}`}>
      {widths.map((w, i) => (
        <div key={i} className={`skeleton h-4 ${w}`} />
      ))}
    </div>
  );
}

export function SectionCard({
  section,
  icon,
  status,
  error,
  onRegenerate,
  children,
}: {
  section: Section;
  icon: ReactNode;
  status: "idle" | "generating" | "success" | "error";
  error?: string | null;
  onRegenerate: () => void;
  children: ReactNode;
}) {
  const meta = sectionMeta[section];

  if (status === "idle") return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm"
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${meta.railClass}`} />

      <div className="p-5 pl-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-canvas text-muted">
              {icon}
            </div>
            <div>
              <h3 className="font-display text-[15px] font-semibold tracking-tight text-ink">
                {meta.label}
              </h3>
              <p className="text-[13px] text-muted">{meta.subtitle}</p>
            </div>
          </div>

          {(status === "success" || status === "error") && (
            <button
              onClick={onRegenerate}
              className="no-print flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-[13px] font-medium text-muted transition-colors hover:bg-card-hover hover:text-ink"
              aria-label={`Regenerate ${meta.label}`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Regenerate</span>
            </button>
          )}
        </div>

        {status === "generating" && <Skeleton section={section} />}

        {status === "error" && (
          <div className="flex items-start gap-3 rounded-lg bg-risks-light p-4 text-[14px]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-risks" />
            <div>
              <p className="font-medium text-risks">Generation failed</p>
              <p className="mt-1 text-muted">
                {error || "Something went wrong."}{" "}
                <button
                  onClick={onRegenerate}
                  className="font-medium text-ink underline underline-offset-2"
                >
                  Try again
                </button>
              </p>
            </div>
          </div>
        )}

        {status === "success" && children}
      </div>
    </motion.div>
  );
}
