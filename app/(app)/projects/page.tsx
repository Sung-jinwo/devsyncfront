import type { Metadata } from "next";
import Link from "next/link";
import { requireUser, canCreateProjects } from "@/lib/auth";
import { getIndicators, getProjects } from "@/lib/data";
import { formatDate, TASK_STATUS_LABEL } from "@/lib/format";
import { PageHeader, Panel, PanelBody } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { ProgressRing, StackedBar } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/feedback";
import { NewProjectButton } from "@/components/projects/new-project-button";
import { ArrowRightIcon, ProjectsIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Proyectos" };
export const instant = false;

const STATUS_COLORS: Array<{ status: keyof typeof TASK_STATUS_LABEL; color: string }> = [
  { status: "COMPLETED", color: "var(--success)" },
  { status: "IN_REVIEW", color: "var(--info)" },
  { status: "IN_PROGRESS", color: "var(--accent)" },
  { status: "PENDING", color: "var(--line-strong)" },
  { status: "BLOCKED", color: "var(--danger)" },
];

export default async function ProjectsPage({
  searchParams,
}: PageProps<"/projects">) {
  const user = await requireUser();
  const params = await searchParams;
  const autoOpen = params.new === "1";

  const projects = await getProjects();
  const indicators = await Promise.all(
    projects.map(async (project) => {
      try {
        return await getIndicators(project.id);
      } catch {
        return null;
      }
    }),
  );

  const pairs = projects.map((project, index) => ({
    project,
    indicators: indicators[index],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Badge tone="neutral" dot>
            {projects.length} {projects.length === 1 ? "proyecto" : "proyectos"}
          </Badge>
        }
        title="Proyectos"
        description="Cada proyecto reúne su tablero, dailies, decisiones y miembros. El avance se calcula con las tareas completadas."
        actions={
          canCreateProjects(user) ? (
            <NewProjectButton
              key={autoOpen ? "open" : "closed"}
              autoOpen={autoOpen}
            />
          ) : null
        }
      />

      {projects.length === 0 ? (
        <Panel>
          <PanelBody>
            <EmptyState
              icon={<ProjectsIcon className="size-5" />}
              title="Aún no hay proyectos"
              description={
                canCreateProjects(user)
                  ? "Crea el primer proyecto para empezar a registrar tareas y contexto."
                  : "Cuando un líder te añada a un proyecto, aparecerá aquí."
              }
              action={
                canCreateProjects(user) ? (
                  <NewProjectButton
              key={autoOpen ? "open" : "closed"}
              autoOpen={autoOpen}
            />
                ) : null
              }
            />
          </PanelBody>
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pairs.map(({ project, indicators: data }) => {
            const completion = data?.completionPercentage ?? 0;
            const segments = STATUS_COLORS.map((entry) => ({
              label: TASK_STATUS_LABEL[entry.status],
              value: data?.byStatus[entry.status] ?? 0,
              color: entry.color,
            }));
            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="surface-card group flex flex-col p-4 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-lift)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <ProjectsIcon className="size-4" />
                  </div>
                  {data && data.blockedTasks > 0 ? (
                    <Badge tone="danger" dot>
                      {data.blockedTasks} bloqueada
                      {data.blockedTasks === 1 ? "" : "s"}
                    </Badge>
                  ) : (
                    <Badge tone="success" dot>
                      Sin bloqueos
                    </Badge>
                  )}
                </div>

                <h2 className="mt-3 line-clamp-1 text-sm font-semibold tracking-tight text-ink">
                  {project.name}
                </h2>
                <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-muted">
                  {project.description ?? "Sin descripción."}
                </p>

                <div className="mt-4 flex items-center gap-4">
                  <ProgressRing value={completion} size={62} stroke={6} />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-faint">
                      {data ? `${data.totalTasks} tareas` : "Sin datos"}
                    </p>
                    <div className="mt-1.5">
                      <StackedBar segments={segments} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                      {segments
                        .filter(
                          (segment) =>
                            segment.value > 0 && segment.label !== "Completada",
                        )
                        .slice(0, 3)
                        .map((segment) => (
                          <span
                            key={segment.label}
                            className="inline-flex items-center gap-1 text-[10px] text-muted"
                          >
                            <span
                              className="size-1.5 rounded-full"
                              style={{ backgroundColor: segment.color }}
                            />
                            {segment.value} {segment.label.toLowerCase()}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[10px] uppercase tracking-wider text-faint">
                    {formatDate(project.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                    Abrir
                    <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <Panel className="px-4 py-3 sm:px-5">
        <p className="text-[11px] leading-5 text-muted">
          El avance de cada proyecto se calcula como tareas completadas sobre el
          total. Los bloqueos se cuentan por separado porque requieren una
          acción del equipo.
        </p>
      </Panel>
    </div>
  );
}
