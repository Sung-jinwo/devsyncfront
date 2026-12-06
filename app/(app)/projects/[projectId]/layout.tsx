import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getIndicators, getMembers, getProject } from "@/lib/data";
import { isProjectLead } from "@/lib/permissions";
import { formatDate } from "@/lib/format";
import { ProjectTabs } from "@/components/projects/project-tabs";
import { Badge } from "@/components/ui/badge";
import { ChevronLeftIcon } from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const instant = false;

export default async function ProjectLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  requireUuid(projectId);
  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);

  if (!project) notFound();

  const [members, indicators] = await Promise.all([
    getMembers(projectId),
    getIndicators(projectId).catch(() => null),
  ]);
  const lead = isProjectLead(user, members);

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/projects"
          className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-ink"
        >
          <ChevronLeftIcon className="size-3.5" />
          Todos los proyectos
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <Badge tone={lead ? "accent" : "neutral"}>
                {lead ? "Lideras este proyecto" : "Miembro"}
              </Badge>
              <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                desde {formatDate(project.createdAt)}
              </span>
              {project.archived ? (
                <Badge tone="warning">Archivado</Badge>
              ) : null}
            </div>
            <h1 className="text-balance text-2xl font-semibold tracking-tight text-ink">
              {project.name}
            </h1>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-muted">
              {project.description ?? "Este proyecto aún no tiene descripción."}
            </p>
          </div>
          {indicators ? (
            <div className="flex items-center gap-4 rounded-xl border border-line bg-surface px-4 py-2.5">
              <div>
                <p className="font-mono text-lg font-semibold leading-none text-ink">
                  {indicators.totalTasks}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                  tareas
                </p>
              </div>
              <span className="h-8 w-px bg-line" aria-hidden="true" />
              <div>
                <p className="font-mono text-lg font-semibold leading-none text-ink">
                  {Math.round(indicators.completionPercentage)}%
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                  avance
                </p>
              </div>
              <span className="h-8 w-px bg-line" aria-hidden="true" />
              <div>
                <p
                  className={
                    indicators.blockedTasks > 0
                      ? "font-mono text-lg font-semibold leading-none text-danger"
                      : "font-mono text-lg font-semibold leading-none text-ink"
                  }
                >
                  {indicators.blockedTasks}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                  bloqueos
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <ProjectTabs
        projectId={projectId}
        blockedTasks={indicators?.blockedTasks}
      />
      {children}
    </div>
  );
}
