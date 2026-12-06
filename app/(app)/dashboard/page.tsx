import type { Metadata } from "next";
import Link from "next/link";
import { requireUser, canCreateProjects } from "@/lib/auth";
import { getIndicators, getProjects, getTasks } from "@/lib/data";
import { todayISO } from "@/lib/dates";
import {
  firstName,
  formatPercent,
  formatShortDate,
  pluralize,
  TASK_STATUS_LABEL,
} from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Indicators, Project, Task } from "@/lib/types";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/feedback";
import {
  ActivityIcon,
  AlertIcon,
  ArrowRightIcon,
  BoardIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  PlusIcon,
  ProjectsIcon,
} from "@/components/icons";

export const metadata: Metadata = { title: "Panel" };
export const instant = false;

interface ProjectSnapshot {
  project: Project;
  indicators: Indicators | null;
  tasks: Task[];
}

export default async function DashboardPage() {
  const user = await requireUser();
  const today = await todayISO();
  const projects = await getProjects();

  const snapshots: ProjectSnapshot[] = await Promise.all(
    projects.map(async (project) => {
      const [indicators, tasks] = await Promise.allSettled([
        getIndicators(project.id),
        getTasks(project.id),
      ]);
      return {
        project,
        indicators: indicators.status === "fulfilled" ? indicators.value : null,
        tasks: tasks.status === "fulfilled" ? tasks.value : [],
      };
    }),
  );

  const totals = snapshots.reduce(
    (accumulator, snapshot) => {
      const indicators = snapshot.indicators;
      if (!indicators) return accumulator;
      accumulator.total += indicators.totalTasks;
      accumulator.completed += indicators.byStatus.COMPLETED ?? 0;
      accumulator.blocked += indicators.blockedTasks;
      accumulator.inProgress += indicators.byStatus.IN_PROGRESS ?? 0;
      accumulator.inReview += indicators.byStatus.IN_REVIEW ?? 0;
      return accumulator;
    },
    { total: 0, completed: 0, blocked: 0, inProgress: 0, inReview: 0 },
  );

  const globalCompletion =
    totals.total === 0 ? 0 : (totals.completed * 100) / totals.total;

  const blockedTasks = snapshots.flatMap((snapshot) =>
    snapshot.tasks
      .filter((task) => task.status === "BLOCKED")
      .map((task) => ({ task, project: snapshot.project })),
  );

  const horizon = new Date(`${today}T00:00:00Z`);
  horizon.setUTCDate(horizon.getUTCDate() + 10);
  const horizonISO = horizon.toISOString().slice(0, 10);

  const upcoming = snapshots
    .flatMap((snapshot) =>
      snapshot.tasks
        .filter(
          (task) =>
            task.dueDate &&
            task.status !== "COMPLETED" &&
            task.dueDate <= horizonISO,
        )
        .map((task) => ({ task, project: snapshot.project })),
    )
    .sort((left, right) =>
      (left.task.dueDate ?? "").localeCompare(right.task.dueDate ?? ""),
    )
    .slice(0, 6);

  const activeProjects = [...snapshots]
    .sort((left, right) => {
      const leftBlocked = left.indicators?.blockedTasks ?? 0;
      const rightBlocked = right.indicators?.blockedTasks ?? 0;
      if (leftBlocked !== rightBlocked) return rightBlocked - leftBlocked;
      const leftCompletion = left.indicators?.completionPercentage ?? 0;
      const rightCompletion = right.indicators?.completionPercentage ?? 0;
      return leftCompletion - rightCompletion;
    })
    .slice(0, 5);

  const stats = [
    {
      label: "Proyectos",
      value: String(projects.length),
      hint: pluralize(projects.length, "espacio activo", "espacios activos"),
      icon: ProjectsIcon,
      tone: "text-info bg-info-soft",
    },
    {
      label: "Tareas totales",
      value: String(totals.total),
      hint: `${totals.completed} completadas`,
      icon: BoardIcon,
      tone: "text-accent bg-accent-soft",
    },
    {
      label: "En curso",
      value: String(totals.inProgress + totals.inReview),
      hint: `${totals.inReview} en revisión`,
      icon: ActivityIcon,
      tone: "text-warning bg-warning-soft",
    },
    {
      label: "Bloqueadas",
      value: String(totals.blocked),
      hint:
        totals.blocked === 0 ? "Sin bloqueos" : "Requieren atención",
      icon: AlertIcon,
      tone: totals.blocked > 0 ? "text-danger bg-danger-soft" : "text-success bg-success-soft",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Badge tone="neutral" dot>
            {projects.length > 0
              ? `${projects.length} ${projects.length === 1 ? "proyecto visible" : "proyectos visibles"}`
              : "Sin proyectos"}
          </Badge>
        }
        title={`Hola, ${firstName(user.displayName)}`}
        description="Este es el estado del trabajo que puedes ver hoy. Revisa bloqueos, avances y lo que viene."
        actions={
          canCreateProjects(user) ? (
            <Link href="/projects?new=1" className={buttonStyles("primary", "md")}>
              <PlusIcon className="size-4" />
              Nuevo proyecto
            </Link>
          ) : null
        }
      />

      <section
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        aria-label="Indicadores principales"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="surface-card p-4">
              <div className="flex items-center justify-between">
                <p className="label-caps">{stat.label}</p>
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-lg",
                    stat.tone,
                  )}
                >
                  <Icon className="size-3.5" />
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-ink">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">{stat.hint}</p>
            </div>
          );
        })}
      </section>

      {projects.length === 0 ? (
        <Panel className="p-2">
          <PanelBody>
            <EmptyState
              icon={<ProjectsIcon className="size-5" />}
              title="Tu espacio está listo para el primer proyecto"
              description={
                canCreateProjects(user)
                  ? "Crea un proyecto para empezar a organizar tareas, dailies y decisiones técnicas."
                  : "Cuando un líder te añada a un proyecto, aparecerá aquí con sus indicadores y actividad."
              }
              action={
                canCreateProjects(user) ? (
                  <Link href="/projects?new=1" className={buttonStyles("primary", "md")}>
                    <PlusIcon className="size-4" />
                    Crear proyecto
                  </Link>
                ) : null
              }
            />
          </PanelBody>
        </Panel>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <Panel>
            <PanelHeader
              title="Proyectos en marcha"
              description="Ordenados por bloqueos y avance."
              icon={<ProjectsIcon className="size-4" />}
              action={
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-opacity hover:opacity-80"
                >
                  Ver todos
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              }
            />
            <div className="divide-y divide-line">
              {activeProjects.map((snapshot) => {
                const indicators = snapshot.indicators;
                const completion = indicators?.completionPercentage ?? 0;
                return (
                  <Link
                    key={snapshot.project.id}
                    href={`/projects/${snapshot.project.id}`}
                    className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-surface-2 sm:px-5"
                  >
                    <div className="hidden sm:block">
                      <ProgressRing
                        value={completion}
                        size={52}
                        stroke={5}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-ink">
                          {snapshot.project.name}
                        </p>
                        {indicators && indicators.blockedTasks > 0 ? (
                          <Badge tone="danger">
                            {indicators.blockedTasks} bloqueo
                            {indicators.blockedTasks === 1 ? "" : "s"}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                        {snapshot.project.description ?? "Sin descripción."}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <ProgressBar
                          value={completion}
                          tone={
                            indicators && indicators.blockedTasks > 0
                              ? "warning"
                              : "accent"
                          }
                          className="max-w-[220px]"
                        />
                        <span className="font-mono text-[10px] text-faint">
                          {indicators
                            ? `${indicators.totalTasks} tareas`
                            : "Sin datos"}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-sm font-semibold text-ink">
                        {formatPercent(completion)}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-faint">
                        avance
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="flex items-center justify-between border-t border-line bg-surface-2/60 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2 text-[11px] text-muted">
                <CheckIcon className="size-3.5 text-success" />
                {totals.completed} de {totals.total} tareas completadas
              </div>
              <span className="font-mono text-xs font-semibold text-ink">
                {formatPercent(globalCompletion)}
              </span>
            </div>
          </Panel>

          <div className="space-y-4">
            <Panel>
              <PanelHeader
                title="Bloqueos activos"
                description="Lo que está deteniendo al equipo."
                icon={<AlertIcon className="size-4" />}
                action={
                  blockedTasks.length > 0 ? (
                    <Badge tone="danger">{blockedTasks.length}</Badge>
                  ) : (
                    <Badge tone="success">Al día</Badge>
                  )
                }
              />
              {blockedTasks.length === 0 ? (
                <PanelBody>
                  <p className="text-xs leading-5 text-muted">
                    No hay tareas bloqueadas ahora mismo. Buen momento para
                    revisar lo que está en revisión.
                  </p>
                </PanelBody>
              ) : (
                <ul className="divide-y divide-line">
                  {blockedTasks.slice(0, 4).map(({ task, project }) => (
                    <li key={task.id}>
                      <Link
                        href={`/projects/${project.id}/tasks/${task.id}`}
                        className="block px-4 py-3 transition-colors hover:bg-surface-2 sm:px-5"
                      >
                        <p className="line-clamp-1 text-xs font-medium text-ink">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {project.name}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel>
              <PanelHeader
                title="Próximas fechas"
                description="Tareas con vencimiento cercano."
                icon={<CalendarIcon className="size-4" />}
              />
              {upcoming.length === 0 ? (
                <PanelBody>
                  <p className="text-xs leading-5 text-muted">
                    No hay tareas con fecha límite en los próximos días.
                  </p>
                </PanelBody>
              ) : (
                <ul className="divide-y divide-line">
                  {upcoming.map(({ task, project }) => {
                    const overdue = Boolean(
                      task.dueDate && task.dueDate < today,
                    );
                    return (
                      <li key={task.id}>
                        <Link
                          href={`/projects/${project.id}/tasks/${task.id}`}
                          className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface-2 sm:px-5"
                        >
                          <ClockIcon
                            className={cn(
                              "size-3.5 shrink-0",
                              overdue ? "text-danger" : "text-faint",
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-xs font-medium text-ink">
                              {task.title}
                            </p>
                            <p className="text-[10px] text-faint">
                              {project.name} ·{" "}
                              {TASK_STATUS_LABEL[task.status]}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 font-mono text-[10px]",
                              overdue ? "text-danger" : "text-muted",
                            )}
                          >
                            {formatShortDate(task.dueDate)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
