"use client";

import { useCallback, useRef } from "react";
import { Lightbulb, Sparkles, ChevronDown } from "lucide-react";
import { EXAMPLE_IDEA } from "@/lib/example";
import type { Platform } from "@/lib/schemas";

const CHAR_LIMIT = 1500;

const PLATFORM_OPTIONS: Array<{ value: Platform; label: string }> = [
  { value: "web", label: "Web" },
  { value: "mobile", label: "Mobile" },
  { value: "both", label: "Both" },
  { value: "not-sure", label: "Not sure" },
];

export function IdeaForm({
  idea,
  platform,
  constraints,
  isGenerating,
  onIdeaChange,
  onPlatformChange,
  onConstraintsChange,
  onSubmit,
}: {
  idea: string;
  platform: Platform;
  constraints: string;
  isGenerating: boolean;
  onIdeaChange: (v: string) => void;
  onPlatformChange: (v: Platform) => void;
  onConstraintsChange: (v: string) => void;
  onSubmit: () => void;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && idea.trim() && !isGenerating) {
        e.preventDefault();
        onSubmit();
      }
    },
    [idea, isGenerating, onSubmit]
  );

  const fillExample = useCallback(() => {
    onIdeaChange(EXAMPLE_IDEA.idea);
    onPlatformChange(EXAMPLE_IDEA.platform);
    onConstraintsChange(EXAMPLE_IDEA.constraints);
    textareaRef.current?.focus();
  }, [onIdeaChange, onPlatformChange, onConstraintsChange]);

  const canSubmit = idea.trim().length > 0 && !isGenerating;

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm">
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-light">
              <Lightbulb className="h-4 w-4 text-accent" />
            </div>
            <h2 className="font-display text-[15px] font-semibold tracking-tight text-ink">
              Your idea
            </h2>
          </div>
          <button
            onClick={fillExample}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-card-hover hover:text-ink"
            type="button"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Use an example
          </button>
        </div>

        <textarea
          ref={textareaRef}
          value={idea}
          onChange={(e) => {
            if (e.target.value.length <= CHAR_LIMIT) onIdeaChange(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          placeholder="A mobile app where home cooks sell surplus meals to neighbors..."
          className="w-full resize-none rounded-lg border border-border bg-canvas px-4 py-3 text-[15px] leading-relaxed text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-shadow"
          rows={4}
          disabled={isGenerating}
          aria-label="Product idea"
        />
        <div className="mt-1.5 flex items-center justify-between text-[12px] text-muted">
          <span>Describe the product, not the company</span>
          <span className={idea.length > CHAR_LIMIT * 0.9 ? "text-risks" : ""}>
            {idea.length}/{CHAR_LIMIT}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label className="mb-1.5 block text-[12px] font-semibold uppercase tracking-wide text-muted">
              Platform
            </label>
            <div className="relative">
              <select
                value={platform}
                onChange={(e) => onPlatformChange(e.target.value as Platform)}
                disabled={isGenerating}
                className="w-full appearance-none rounded-lg border border-border bg-canvas px-3 py-2 pr-8 text-[14px] text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-shadow"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </div>
          </div>

          <div className="flex-[2]">
            <label className="mb-1.5 block text-[12px] font-semibold uppercase tracking-wide text-muted">
              Constraints{" "}
              <span className="font-normal normal-case tracking-normal">
                (optional)
              </span>
            </label>
            <input
              type="text"
              value={constraints}
              onChange={(e) => {
                if (e.target.value.length <= 500) onConstraintsChange(e.target.value);
              }}
              placeholder="Solo founder, 8-week runway..."
              disabled={isGenerating}
              className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-[14px] text-ink placeholder:text-muted/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-shadow"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border bg-canvas/50 px-5 py-3">
        <span className="hidden text-[13px] text-muted sm:block">
          {isGenerating ? "Generating plan..." : "Press ⌘ + Enter to generate"}
        </span>
        <button
          onClick={onSubmit}
          disabled={!canSubmit}
          className="ml-auto flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-[14px] font-semibold text-white shadow-sm transition-all hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="opacity-25"
                />
                <path
                  d="M4 12a8 8 0 018-8"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="opacity-75"
                />
              </svg>
              Generating...
            </>
          ) : (
            "Generate plan"
          )}
        </button>
      </div>
    </div>
  );
}
