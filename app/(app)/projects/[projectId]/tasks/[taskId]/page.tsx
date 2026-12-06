import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  getMembers,
  getProject,
  getTask,
  getTaskActivities,
  getTasks,
} from "@/lib/data";
import { getUserDirectory, labelForUserId } from "@/lib/users";
import { canEditTask, isProjectLead } from "@/lib/permissions";
import { todayISO } from "@/lib/dates";
import {
  ACTIVITY_LABEL,
  activityDetails,
  dueLabel,
  formatDate,
  formatDateTime,
  TASK_PRIORITY_LABEL,
  TASK_STATUS_DESCRIPTION,
  TASK_STATUS_LABEL,
  TASK_TYPE_LABEL,
} from "@/lib/format";
import type { TaskPriority, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/cn";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { TaskActions, type ActionMember } from "@/components/tasks/task-actions";
import {
  ActivityIcon,
  ArrowRightIcon,
  BoardIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ClockIcon,
  GitBranchIcon,
  LinkIcon,
} from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const metadata: Metadata = { title: "Tarea" };
export const instant = false;

const STATUS_TONES: Record<TaskStatus, BadgeTone> = {
  PENDING: "neutral",
  IN_PROGRESS: "accent",
  IN_REVIEW: "info",
  BLOCKED: "danger",
  COMPLETED: "success",
};

const PRIORITY_TONES: Record<TaskPriority, BadgeTone> = {
  LOW: "neutral",
  MEDIUM: "info",
  HIGH: "warning",
  URGENT: "danger",
};

const ACTIVITY_ICONS: Record<string, string> = {
  CREATED: "bg-info-soft text-info",
  STATUS_CHANGED: "bg-accent-soft text-accent",
  BLOCKED: "bg-danger-soft text-danger",
  BLOCK_RESOLVED: "bg-success-soft text-success",
};

export default async function TaskDetailPage({
  params,
  searchParams,
}: PageProps<"/projects/[projectId]/tasks/[taskId]">) {
  const { projectId, taskId } = await params;
  requireUuid(projectId);
  requireUuid(taskId);
  const query = await searchParams;
  const created = query.created === "1";

  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);
  if (!project) notFound();

  const [task, activities, members, tasks, directory] = await Promise.all([
    getTask(projectId, taskId),
    getTaskActivities(projectId, taskId),
    getMembers(projectId),
    getTasks(projectId),
    getUserDirectory(user),
  ]);

  if (!task) notFound();

  const today = await todayISO();
  const lead = isProjectLead(user, members);
  const canEdit = canEditTask(user, lead, task);
  const due = dueLabel(task.dueDate, today);
  const taskById = new Map(tasks.map((item) => [item.id, item]));
  const dependencies = task.dependencyIds
    .map((id) => taskById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const dependents = tasks.filter((item) =>
    item.dependencyIds.includes(task.id),
  );
  const actionMembers: ActionMember[] = members.map((member) => ({
    userId: member.userId,
    label:
      member.userId === user.id
        ? `${user.displayName} (tú)`
        : labelForUserId(directory, member.userId),
  }));

  return (
    <div className="space-y-5">
      <div>
        <Link
          href={`/projects/${projectId}/tasks`}
          className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-ink"
        >
          <ChevronLeftIcon className="size-3.5" />
          Volver al tablero
        </Link>
        <PageHeader
          eyebrow={
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={STATUS_TONES[task.status]} dot>
                {TASK_STATUS_LABEL[task.status]}
              </Badge>
              <Badge tone={PRIORITY_TONES[task.priority]}>
                {TASK_PRIORITY_LABEL[task.priority]}
              </Badge>
              <span className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">
                {TASK_TYPE_LABEL[task.taskType]}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                {task.id.slice(0, 8)}
              </span>
            </div>
          }
          title={task.title}
          description={TASK_STATUS_DESCRIPTION[task.status]}
          actions={
            <Link
              href={`/projects/${projectId}/tasks`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line-strong"
            >
              <BoardIcon className="size-3.5" />
              Tablero
            </Link>
          }
        />
      </div>

      {created ? (
        <Alert tone="success" title="Tarea creada">
          El tablero y los indicadores del proyecto ya reflejan la nueva tarea.
        </Alert>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4">
          <Panel>
            <PanelHeader
              title="Descripción"
              icon={<BoardIcon className="size-4" />}
            />
            <PanelBody>
              <p className="whitespace-pre-wrap text-sm leading-7 text-ink-soft">
                {task.description}
              </p>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Criterios de aceptación"
              description="Lo que debe cumplirse para considerar la tarea terminada."
              icon={<CheckIcon className="size-4" />}
            />
            <PanelBody>
              <p className="whitespace-pre-wrap text-sm leading-7 text-ink-soft">
                {task.acceptanceCriteria}
              </p>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Dependencias"
              description="Tareas que deben avanzar antes, y tareas que esperan por esta."
              icon={<GitBranchIcon className="size-4" />}
              action={
                <Badge tone="neutral">
                  {dependencies.length} antes · {dependents.length} después
                </Badge>
              }
            />
            {dependencies.length === 0 && dependents.length === 0 ? (
              <PanelBody>
                <p className="text-xs leading-5 text-muted">
                  Esta tarea no tiene dependencias registradas.
                </p>
              </PanelBody>
            ) : (
              <PanelBody className="space-y-4">
                {dependencies.length > 0 ? (
                  <div>
                    <p className="label-caps mb-2">Debe avanzar antes</p>
                    <ul className="space-y-1.5">
                      {dependencies.map((dependency) => (
                        <li key={dependency.id}>
                          <Link
                            href={`/projects/${projectId}/tasks/${dependency.id}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs transition-colors hover:border-line-strong"
                          >
                            <span className="min-w-0 truncate text-ink">
                              {dependency.title}
                            </span>
                            <Badge tone={STATUS_TONES[dependency.status]}>
                              {TASK_STATUS_LABEL[dependency.status]}
                            </Badge>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {dependents.length > 0 ? (
                  <div>
                    <p className="label-caps mb-2">Esperan por esta tarea</p>
                    <ul className="space-y-1.5">
                      {dependents.map((dependent) => (
                        <li key={dependent.id}>
                          <Link
                            href={`/projects/${projectId}/tasks/${dependent.id}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs transition-colors hover:border-line-strong"
                          >
                            <span className="min-w-0 truncate text-ink">
                              {dependent.title}
                            </span>
                            <Badge tone={STATUS_TONES[dependent.status]}>
                              {TASK_STATUS_LABEL[dependent.status]}
                            </Badge>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </PanelBody>
            )}
          </Panel>

          <Panel>
            <PanelHeader
              title="Actividad"
              description="El historial de cambios de esta tarea."
              icon={<ActivityIcon className="size-4" />}
              action={<Badge tone="neutral">{activities.length}</Badge>}
            />
            {activities.length === 0 ? (
              <PanelBody>
                <EmptyState
                  icon={<ActivityIcon className="size-5" />}
                  title="Sin actividad todavía"
                  description="Los cambios de estado, bloqueos y resoluciones aparecerán aquí."
                />
              </PanelBody>
            ) : (
              <ol className="relative space-y-0 px-4 py-4 sm:px-5">
                {activities.map((activity, index) => {
                  const label =
                    ACTIVITY_LABEL[activity.activityType] ??
                    activity.activityType;
                  const iconClass =
                    ACTIVITY_ICONS[activity.activityType] ??
                    "bg-surface-3 text-muted";
                  return (
                    <li key={activity.id} className="relative flex gap-3 pb-4 last:pb-0">
                      {index < activities.length - 1 ? (
                        <span
                          className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-line"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={cn(
                          "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full",
                          iconClass,
                        )}
                      >
                        <ActivityIcon className="size-3.5" />
                      </span>
                      <div className="min-w-0 flex-1 pt-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <p className="text-xs font-medium text-ink">{label}</p>
                          <span className="font-mono text-[10px] text-faint">
                            {formatDateTime(activity.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-5 text-muted">
                          {activityDetails(activity.details)}
                        </p>
                        <p className="mt-0.5 text-[10px] text-faint">
                          por {labelForUserId(directory, activity.actorId)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel>
            <PanelHeader
              title="Estado y acciones"
              icon={<ClockIcon className="size-4" />}
              action={
                <Badge tone={STATUS_TONES[task.status]}>
                  {TASK_STATUS_LABEL[task.status]}
                </Badge>
              }
            />
            <PanelBody>
              <TaskActions
                projectId={projectId}
                taskId={task.id}
                status={task.status}
                isLead={lead}
                canEdit={canEdit}
                members={actionMembers}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Detalles"
              icon={<CalendarIcon className="size-4" />}
            />
            <PanelBody>
              <dl className="space-y-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted">Responsable</dt>
                  <dd className="flex min-w-0 items-center gap-1.5 text-right">
                    <Avatar
                      name={labelForUserId(directory, task.assigneeId)}
                      size="xs"
                    />
                    <span className="truncate font-medium text-ink">
                      {labelForUserId(directory, task.assigneeId)}
                    </span>
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted">Fecha límite</dt>
                  <dd
                    className={cn(
                      "text-right font-medium",
                      due?.overdue
                        ? "text-danger"
                        : due?.soon
                          ? "text-warning"
                          : "text-ink",
                    )}
                  >
                    {due ? due.label : "Sin fecha"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted">Creada</dt>
                  <dd className="text-right text-ink-soft">
                    {formatDateTime(task.createdAt)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted">Actualizada</dt>
                  <dd className="text-right text-ink-soft">
                    {formatDateTime(task.updatedAt)}
                  </dd>
                </div>
                {task.dueDate ? (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-muted">Día límite</dt>
                    <dd className="text-right font-mono text-[11px] text-ink-soft">
                      {formatDate(task.dueDate)}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Enlaces"
              icon={<LinkIcon className="size-4" />}
            />
            <PanelBody className="space-y-2">
              {task.repositoryUrl ? (
                <a
                  href={task.repositoryUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs text-ink transition-colors hover:border-line-strong"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GitBranchIcon className="size-3.5 text-muted" />
                    Repositorio
                  </span>
                  <ArrowRightIcon className="size-3.5 text-faint" />
                </a>
              ) : null}
              {task.pullRequestUrl ? (
                <a
                  href={task.pullRequestUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs text-ink transition-colors hover:border-line-strong"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <LinkIcon className="size-3.5 text-muted" />
                    Pull request
                  </span>
                  <ArrowRightIcon className="size-3.5 text-faint" />
                </a>
              ) : null}
              {!task.repositoryUrl && !task.pullRequestUrl ? (
                <p className="text-[11px] leading-5 text-muted">
                  Esta tarea no tiene enlaces de repositorio ni pull request.
                </p>
              ) : null}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
