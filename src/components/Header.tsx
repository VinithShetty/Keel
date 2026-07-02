"use client";

import { useCallback, useEffect, useState } from "react";
import { Anchor, Moon, Sun } from "lucide-react";

export function Header() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = useCallback(() => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("keel-theme", next ? "dark" : "light");
  }, [dark]);

  return (
    <header className="no-print sticky top-0 z-50 border-b border-border bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[860px] items-center justify-between px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
            <Anchor className="h-4 w-4" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            Keel
          </span>
        </div>

        <button
          onClick={toggle}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:bg-card-hover hover:text-ink"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
