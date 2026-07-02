"use client";

import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { Header } from "@/components/Header";
import { IdeaForm } from "@/components/IdeaForm";
import { EmptyState } from "@/components/EmptyState";
import { ScopeCard } from "@/components/ScopeCard";
import { StackCard } from "@/components/StackCard";
import { TimelineCard } from "@/components/TimelineCard";
import { RisksCard } from "@/components/RisksCard";
import { ExportButton } from "@/components/ExportButton";
import type {
  Section,
  Platform,
  ScopeResult,
  StackResult,
  TimelineResult,
  RisksResult,
} from "@/lib/schemas";

type Status = "idle" | "generating" | "success" | "error";

interface SectionState<T> {
  status: Status;
  data: T | null;
  error: string | null;
}

function initialState<T>(): SectionState<T> {
  return { status: "idle", data: null, error: null };
}

function parseSSE(text: string): Array<{ event: string; data: string }> {
  const events: Array<{ event: string; data: string }> = [];
  const blocks = text.split("\n\n").filter(Boolean);
  for (const block of blocks) {
    const lines = block.split("\n");
    let event = "";
    let data = "";
    for (const line of lines) {
      if (line.startsWith("event: ")) event = line.slice(7);
      if (line.startsWith("data: ")) data = line.slice(6);
    }
    if (event && data) events.push({ event, data });
  }
  return events;
}

export default function Home() {
  const [idea, setIdea] = useState("");
  const [platform, setPlatform] = useState<Platform>("not-sure");
  const [constraints, setConstraints] = useState("");
  const [hasGenerated, setHasGenerated] = useState(false);

  const [scope, setScope] = useState<SectionState<ScopeResult>>(initialState);
  const [stack, setStack] = useState<SectionState<StackResult>>(initialState);
  const [timeline, setTimeline] = useState<SectionState<TimelineResult>>(initialState);
  const [risks, setRisks] = useState<SectionState<RisksResult>>(initialState);

  const generateSection = useCallback(
    async <T,>(
      section: Section,
      setter: React.Dispatch<React.SetStateAction<SectionState<T>>>
    ) => {
      setter({ status: "generating", data: null, error: null });

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idea, platform, constraints, section }),
        });

        if (!response.body) throw new Error("No response stream");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
        }

        const events = parseSSE(buffer);

        const errorEvent = events.find((e) => e.event === "error");
        if (errorEvent) {
          const { message } = JSON.parse(errorEvent.data);
          throw new Error(message);
        }

        const resultEvent = events.find((e) => e.event === "result");
        if (!resultEvent) throw new Error("No result received");

        const { data } = JSON.parse(resultEvent.data);
        setter({ status: "success", data: data as T, error: null });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Generation failed";
        setter({ status: "error", data: null, error: message });
      }
    },
    [idea, platform, constraints]
  );

  const generateAll = useCallback(() => {
    if (!idea.trim()) return;
    setHasGenerated(true);
    generateSection<ScopeResult>("scope", setScope);
    generateSection<StackResult>("stack", setStack);
    generateSection<TimelineResult>("timeline", setTimeline);
    generateSection<RisksResult>("risks", setRisks);
  }, [idea, generateSection]);

  const isGenerating =
    scope.status === "generating" ||
    stack.status === "generating" ||
    timeline.status === "generating" ||
    risks.status === "generating";

  return (
    <div className="min-h-screen bg-canvas">
      <Header />

      <main className="mx-auto max-w-[820px] px-5 py-8 sm:py-12">
        <div className="mb-8 text-center sm:mb-10">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Lay the keel before you build
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
            Describe a product idea and get an honest MVP scope, pragmatic tech
            stack, realistic timeline, and ranked risk register.
          </p>
        </div>

        <IdeaForm
          idea={idea}
          platform={platform}
          constraints={constraints}
          isGenerating={isGenerating}
          onIdeaChange={setIdea}
          onPlatformChange={setPlatform}
          onConstraintsChange={setConstraints}
          onSubmit={generateAll}
        />

        <div className="mt-8" aria-live="polite">
          {!hasGenerated && <EmptyState />}

          {hasGenerated && (
            <AnimatePresence mode="sync">
              <div className="space-y-4">
                <ScopeCard
                  data={scope.data}
                  status={scope.status}
                  error={scope.error}
                  onRegenerate={() =>
                    generateSection<ScopeResult>("scope", setScope)
                  }
                />
                <StackCard
                  data={stack.data}
                  status={stack.status}
                  error={stack.error}
                  onRegenerate={() =>
                    generateSection<StackResult>("stack", setStack)
                  }
                />
                <TimelineCard
                  data={timeline.data}
                  status={timeline.status}
                  error={timeline.error}
                  onRegenerate={() =>
                    generateSection<TimelineResult>("timeline", setTimeline)
                  }
                />
                <RisksCard
                  data={risks.data}
                  status={risks.status}
                  error={risks.error}
                  onRegenerate={() =>
                    generateSection<RisksResult>("risks", setRisks)
                  }
                />

                <ExportButton
                  idea={idea}
                  platform={platform}
                  constraints={constraints}
                  scope={scope.data}
                  stack={stack.data}
                  timeline={timeline.data}
                  risks={risks.data}
                />
              </div>
            </AnimatePresence>
          )}
        </div>
      </main>

      <footer className="no-print border-t border-border py-6 text-center text-[13px] text-muted">
        Keel — honest MVP planning, powered by AI
      </footer>
    </div>
  );
}
