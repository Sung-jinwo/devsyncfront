"use client";

import { cn } from "@/lib/cn";
import { MoonIcon, SunIcon } from "@/components/icons";

export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextDark);
    root.style.colorScheme = nextDark ? "dark" : "light";
    try {
      localStorage.setItem("devsync-theme", nextDark ? "dark" : "light");
    } catch {
      // Storage may be unavailable in private contexts.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "relative inline-flex size-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-muted transition-colors hover:border-line-strong hover:text-ink",
        className,
      )}
      aria-label="Cambiar entre tema claro y oscuro"
      title="Cambiar tema"
    >
      <SunIcon className="size-4 dark:hidden" />
      <MoonIcon className="hidden size-4 dark:block" />
    </button>
  );
}
