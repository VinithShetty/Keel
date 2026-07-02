import { Compass } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light">
        <Compass className="h-7 w-7 text-accent" />
      </div>
      <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
        Your plan starts here
      </h2>
      <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted">
        Describe your product idea above and Keel will return a scoped MVP
        plan, tech stack, timeline, and risk register — all tailored to your
        idea.
      </p>
    </div>
  );
}
