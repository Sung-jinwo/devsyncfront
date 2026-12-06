import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  getDecisions,
  getDailies,
  getIndicators,
  getMembers,
  getProject,
  getTasks,
} from "@/lib/data";
import { getUserDirectory, labelForUserId } from "@/lib/users";
import { isProjectLead } from "@/lib/permissions";
import {
  formatDate,
  formatDateTime,
  formatPercent,
  pluralize,
  TASK_STATUS_LABEL,
  TASK_TYPE_LABEL,
} from "@/lib/format";
import type { TaskStatus } from "@/lib/types";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { ProgressRing, StackedBar } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/feedback";
import {
  AlertIcon,
  ArrowRightIcon,
  AssistantIcon,
  BoardIcon,
  DailyIcon,
  DecisionsIcon,
  MembersIcon,
  PlusIcon,
} from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const metadata: Metadata = { title: "Resumen del proyecto" };
export const instant = false;

const STATUS_COLORS: Array<{
  status: TaskStatus;
  color: string;
}> = [
  { status: "COMPLETED", color: "var(--success)" },
  { status: "IN_REVIEW", color: "var(--info)" },
  { status: "IN_PROGRESS", color: "var(--accent)" },
  { status: "PENDING", color: "var(--line-strong)" },
  { status: "BLOCKED", color: "var(--danger)" },
];

export default async function ProjectOverviewPage({
  params,
}: PageProps<"/projects/[projectId]">) {
  const { projectId } = await params;
  requireUuid(projectId);
  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);
  if (!project) notFound();

  const [indicators, tasks, dailies, decisions, members, directory] =
    await Promise.all([
      getIndicators(projectId),
      getTasks(projectId),
      getDailies(projectId),
      getDecisions(projectId),
      getMembers(projectId),
      getUserDirectory(user),
    ]);

  const lead = isProjectLead(user, members);
  const blocked = tasks.filter((task) => task.status === "BLOCKED");
  const recentDailies = [...dailies]
    .sort((left, right) => right.updateDate.localeCompare(left.updateDate))
    .slice(0, 3);
  const recentDecisions = [...decisions]
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .slice(0, 3);
  const segments = STATUS_COLORS.map((entry) => ({
    label: TASK_STATUS_LABEL[entry.status],
    value: indicators.byStatus[entry.status] ?? 0,
    color: entry.color,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Resumen"
        description="Una lectura rápida del avance, los bloqueos y el contexto reciente del proyecto."
        actions={
          <>
            <Link
              href={`/projects/${projectId}/tasks`}
              className={buttonStyles("secondary", "md")}
            >
              <BoardIcon className="size-4" />
              Abrir tablero
            </Link>
            <Link
              href={`/projects/${projectId}/assistant`}
              className={buttonStyles("primary", "md")}
            >
              <AssistantIcon className="size-4" />
              Preguntar al asistente
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
          <PanelHeader
            title="Avance del proyecto"
            description={`${pluralize(indicators.totalTasks, "tarea registrada", "tareas registradas")} · ${formatPercent(indicators.completionPercentage)} completado`}
            icon={<BoardIcon className="size-4" />}
            action={
              indicators.blockedTasks > 0 ? (
                <Badge tone="danger" dot>
                  {indicators.blockedTasks} bloqueada
                  {indicators.blockedTasks === 1 ? "" : "s"}
                </Badge>
              ) : (
                <Badge tone="success" dot>
                  Sin bloqueos
                </Badge>
              )
            }
          />
          <PanelBody className="space-y-5">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <ProgressRing
                value={indicators.completionPercentage}
                size={128}
                stroke={10}
                sublabel="completado"
              />
              <div className="w-full min-w-0 flex-1">
                <div className="mb-2 flex items-center justify-between text-[11px] text-muted">
                  <span>Distribución por estado</span>
                  <span className="font-mono">{indicators.totalTasks} tareas</span>
                </div>
                <StackedBar segments={segments} className="h-2.5" />
                <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {segments.map((segment) => (
                    <li
                      key={segment.label}
                      className="flex items-center justify-between rounded-lg border border-line bg-surface-2 px-2.5 py-1.5"
                    >
                      <span className="flex items-center gap-1.5 text-[10px] text-muted">
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: segment.color }}
                        />
                        {segment.label}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-ink">
                        {segment.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {indicators.totalTasks === 0 ? (
              <EmptyState
                icon={<BoardIcon className="size-5" />}
                title="Todavía no hay tareas"
                description="Crea la primera tarea para empezar a medir el avance del proyecto."
                action={
                  <Link
                    href={`/projects/${projectId}/tasks?new=1`}
                    className={buttonStyles("primary", "md")}
                  >
                    <PlusIcon className="size-4" />
                    Nueva tarea
                  </Link>
                }
              />
            ) : null}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader
            title="Bloqueos activos"
            description="Tareas que necesitan una decisión o apoyo."
            icon={<AlertIcon className="size-4" />}
            action={
              <Badge tone={blocked.length > 0 ? "danger" : "success"}>
                {blocked.length}
              </Badge>
            }
          />
          {blocked.length === 0 ? (
            <PanelBody>
              <p className="text-xs leading-5 text-muted">
                Nada está bloqueado en este momento. Revisa las tareas en
                revisión para mantener el flujo.
              </p>
            </PanelBody>
          ) : (
            <ul className="divide-y divide-line">
              {blocked.slice(0, 5).map((task) => (
                <li key={task.id}>
                  <Link
                    href={`/projects/${projectId}/tasks/${task.id}`}
                    className="block px-4 py-3 transition-colors hover:bg-surface-2 sm:px-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 text-xs font-medium text-ink">
                        {task.title}
                      </p>
                      <Badge tone="danger">Bloqueada</Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {TASK_TYPE_LABEL[task.taskType]} ·{" "}
                      {labelForUserId(directory, task.assigneeId)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <PanelHeader
            title="Dailies recientes"
            description="Lo último que registró el equipo."
            icon={<DailyIcon className="size-4" />}
            action={
              <Link
                href={`/projects/${projectId}/dailies`}
                className="text-[11px] font-medium text-accent hover:opacity-80"
              >
                Ver todos
              </Link>
            }
          />
          {recentDailies.length === 0 ? (
            <PanelBody>
              <p className="text-xs leading-5 text-muted">
                Aún no hay dailies. Registrar el trabajo diario ayuda a
                reconstruir contexto.
              </p>
            </PanelBody>
          ) : (
            <ul className="divide-y divide-line">
              {recentDailies.map((daily) => (
                <li key={daily.id} className="px-4 py-3 sm:px-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-ink">
                      {formatDate(daily.updateDate)}
                    </p>
                    <span className="text-[10px] text-faint">
                      {labelForUserId(directory, daily.userId)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted">
                    {daily.completedWork}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader
            title="Decisiones recientes"
            description="El porqué detrás del código."
            icon={<DecisionsIcon className="size-4" />}
            action={
              <Link
                href={`/projects/${projectId}/decisions`}
                className="text-[11px] font-medium text-accent hover:opacity-80"
              >
                Ver todas
              </Link>
            }
          />
          {recentDecisions.length === 0 ? (
            <PanelBody>
              <p className="text-xs leading-5 text-muted">
                No hay decisiones registradas. Documentar una decisión evita
                reabrir el mismo debate.
              </p>
            </PanelBody>
          ) : (
            <ul className="divide-y divide-line">
              {recentDecisions.map((decision) => (
                <li key={decision.id} className="px-4 py-3 sm:px-5">
                  <p className="line-clamp-1 text-[11px] font-semibold text-ink">
                    {decision.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-muted">
                    {decision.decision}
                  </p>
                  <p className="mt-1 text-[10px] text-faint">
                    {formatDateTime(decision.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader
            title="Equipo"
            description={`${members.length} ${members.length === 1 ? "persona" : "personas"} con acceso.`}
            icon={<MembersIcon className="size-4" />}
            action={
              <Link
                href={`/projects/${projectId}/members`}
                className="text-[11px] font-medium text-accent hover:opacity-80"
              >
                Gestionar
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {members.slice(0, 5).map((member) => {
              const label = labelForUserId(directory, member.userId);
              return (
                <li
                  key={member.id}
                  className="flex items-center gap-2.5 px-4 py-2.5 sm:px-5"
                >
                  <Avatar name={label} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-ink">
                      {label}
                    </p>
                    <p className="text-[10px] text-faint">
                      {member.userId === user.id ? "Tú" : "Miembro"}
                    </p>
                  </div>
                  <Badge tone={member.membershipRole === "LEAD" ? "accent" : "neutral"}>
                    {member.membershipRole === "LEAD" ? "Líder" : "Miembro"}
                  </Badge>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-line px-4 py-3 sm:px-5">
            <Link
              href={`/projects/${projectId}/members`}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:opacity-80"
            >
              Ver miembros y roles
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </Panel>
      </div>

      {lead ? (
        <Panel className="border-accent/25 bg-accent-soft/40">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            <div>
              <p className="text-xs font-semibold text-ink">
                Lideras este proyecto
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                Puedes añadir miembros, completar tareas y gestionar el contexto
                del equipo.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/projects/${projectId}/members`}
                className={buttonStyles("secondary", "sm")}
              >
                <MembersIcon className="size-3.5" />
                Miembros
              </Link>
              <Link
                href={`/projects/${projectId}/tasks?new=1`}
                className={buttonStyles("primary", "sm")}
              >
                <PlusIcon className="size-3.5" />
                Nueva tarea
              </Link>
            </div>
          </div>
        </Panel>
      ) : null}
    </div>
  );
}
