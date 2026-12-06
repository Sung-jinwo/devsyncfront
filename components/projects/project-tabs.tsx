"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  AssistantIcon,
  BoardIcon,
  DailyIcon,
  DashboardIcon,
  DecisionsIcon,
  MembersIcon,
} from "@/components/icons";

const TABS = [
  { segment: "", label: "Resumen", icon: DashboardIcon },
  { segment: "tasks", label: "Tablero", icon: BoardIcon },
  { segment: "dailies", label: "Dailies", icon: DailyIcon },
  { segment: "decisions", label: "Decisiones", icon: DecisionsIcon },
  { segment: "assistant", label: "Asistente", icon: AssistantIcon },
  { segment: "members", label: "Miembros", icon: MembersIcon },
];

export function ProjectTabs({
  projectId,
  blockedTasks,
}: {
  projectId: string;
  blockedTasks?: number;
}) {
  const pathname = usePathname();
  const base = `/projects/${projectId}`;

  return (
    <div className="-mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      <nav
        className="flex min-w-max items-center gap-1 pb-0"
        aria-label="Secciones del proyecto"
      >
        {TABS.map((tab) => {
          const href = tab.segment ? `${base}/${tab.segment}` : base;
          const active = tab.segment
            ? pathname === href || pathname.startsWith(`${href}/`)
            : pathname === base;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.segment || "overview"}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative inline-flex items-center gap-1.5 border-b-2 px-2.5 py-2.5 text-xs font-medium transition-colors sm:px-3",
                active
                  ? "border-accent text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              <Icon className="size-3.5" />
              {tab.label}
              {tab.segment === "tasks" && blockedTasks ? (
                <span className="rounded-full bg-danger-soft px-1.5 text-[10px] font-semibold text-danger">
                  {blockedTasks}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
