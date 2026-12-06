"use client";

import {
  useActionState,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createTaskAction, confirmDuplicateAction } from "@/actions/tasks";
import { initialFormState, type FormState } from "@/lib/action-state";
import {
  dueLabel,
  formatDateTime,
  formatPercent,
  TASK_PRIORITY_LABEL,
  TASK_STATUS_LABEL,
  TASK_TYPE_LABEL,
} from "@/lib/format";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_TYPES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/types";
import { cn } from "@/lib/cn";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Checkbox,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { Avatar } from "@/components/ui/avatar";
import {
  ArrowRightIcon,
  FlagIcon,
  GitBranchIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "@/components/icons";

export interface BoardMember {
  userId: string;
  label: string;
  membershipRole: "LEAD" | "MEMBER";
}

const COLUMN_TONES: Record<TaskStatus, string> = {
  PENDING: "bg-line-strong",
  IN_PROGRESS: "bg-accent",
  IN_REVIEW: "bg-info",
  BLOCKED: "bg-danger",
  COMPLETED: "bg-success",
};

const PRIORITY_TONES: Record<TaskPriority, BadgeTone> = {
  LOW: "neutral",
  MEDIUM: "info",
  HIGH: "warning",
  URGENT: "danger",
};

function TaskCard({
  task,
  projectId,
  assigneeLabel,
  today,
}: {
  task: Task;
  projectId: string;
  assigneeLabel: string;
  today: string;
}) {
  const due = dueLabel(task.dueDate, today);
  return (
    <Link
      href={`/projects/${projectId}/tasks/${task.id}`}
      className="group block rounded-xl border border-line bg-surface p-3 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-soft)]"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-xs font-medium leading-5 text-ink">
          {task.title}
        </p>
        <FlagIcon
          className={cn(
            "mt-0.5 size-3.5 shrink-0",
            task.priority === "URGENT"
              ? "text-danger"
              : task.priority === "HIGH"
                ? "text-warning"
                : "text-faint",
          )}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge tone={PRIORITY_TONES[task.priority]}>
          {TASK_PRIORITY_LABEL[task.priority]}
        </Badge>
        <span className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">
          {TASK_TYPE_LABEL[task.taskType]}
        </span>
        {task.dependencyIds.length > 0 ? (
          <span
            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted"
            title={`${task.dependencyIds.length} dependencias`}
          >
            <GitBranchIcon className="size-2.5" />
            {task.dependencyIds.length}
          </span>
        ) : null}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line pt-2.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <Avatar name={assigneeLabel} size="xs" />
          <span className="truncate text-[10px] text-muted">
            {assigneeLabel}
          </span>
        </span>
        {due ? (
          <span
            className={cn(
              "shrink-0 text-[10px]",
              due.overdue
                ? "text-danger"
                : due.soon
                  ? "text-warning"
                  : "text-faint",
            )}
          >
            {due.label}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export function TaskBoard({
  projectId,
  tasks,
  members,
  today,
  autoOpen,
}: {
  projectId: string;
  tasks: Task[];
  members: BoardMember[];
  today: string;
  autoOpen: boolean;
}) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(autoOpen);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [assignee, setAssignee] = useState("all");
  const [priority, setPriority] = useState("all");
  const [type, setType] = useState("all");

  const [createState, createFormAction, createPending] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const result = await createTaskAction(previous, formData);
      if (result.duplicate) {
        setCreateOpen(false);
        setDuplicateOpen(true);
      }
      return result;
    },
    initialFormState,
  );
  const [confirmState, confirmFormAction, confirmPending] = useActionState(
    confirmDuplicateAction,
    initialFormState,
  );

  const memberLabel = useMemo(() => {
    const map = new Map<string, string>();
    for (const member of members) map.set(member.userId, member.label);
    return map;
  }, [members]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return tasks.filter((task) => {
      if (normalized) {
        const haystack = `${task.title} ${task.description} ${task.acceptanceCriteria}`.toLowerCase();
        if (!haystack.includes(normalized)) return false;
      }
      if (assignee === "unassigned") {
        if (task.assigneeId) return false;
      } else if (assignee !== "all" && task.assigneeId !== assignee) {
        return false;
      }
      if (priority !== "all" && task.priority !== priority) return false;
      if (type !== "all" && task.taskType !== type) return false;
      return true;
    });
  }, [tasks, query, assignee, priority, type]);

  const grouped = useMemo(() => {
    const map = new Map<TaskStatus, Task[]>();
    for (const status of TASK_STATUSES) map.set(status, []);
    for (const task of filtered) {
      map.get(task.status)?.push(task);
    }
    return map;
  }, [filtered]);

  const activeFilters =
    query.trim().length > 0 ||
    assignee !== "all" ||
    priority !== "all" ||
    type !== "all";

  function closeCreate() {
    setCreateOpen(false);
    if (autoOpen) router.replace(`/projects/${projectId}/tasks`, { scroll: false });
  }

  function cancelDuplicate() {
    setDuplicateOpen(false);
    setCreateOpen(true);
  }

  const dependencyOptions = tasks.filter((task) => task.status !== "COMPLETED");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-44 flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por título, descripción o criterio…"
            className="pl-9"
            aria-label="Buscar tareas"
          />
        </div>
        <Select
          value={assignee}
          onChange={(event) => setAssignee(event.target.value)}
          aria-label="Filtrar por responsable"
          className="w-auto min-w-32"
        >
          <option value="all">Todos</option>
          <option value="unassigned">Sin asignar</option>
          {members.map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.label}
            </option>
          ))}
        </Select>
        <Select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          aria-label="Filtrar por prioridad"
          className="w-auto min-w-28"
        >
          <option value="all">Prioridad</option>
          {TASK_PRIORITIES.map((value) => (
            <option key={value} value={value}>
              {TASK_PRIORITY_LABEL[value]}
            </option>
          ))}
        </Select>
        <Select
          value={type}
          onChange={(event) => setType(event.target.value)}
          aria-label="Filtrar por tipo"
          className="w-auto min-w-28"
        >
          <option value="all">Tipo</option>
          {TASK_TYPES.map((value) => (
            <option key={value} value={value}>
              {TASK_TYPE_LABEL[value]}
            </option>
          ))}
        </Select>
        {activeFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery("");
              setAssignee("all");
              setPriority("all");
              setType("all");
            }}
          >
            <XIcon className="size-3.5" />
            Limpiar
          </Button>
        ) : null}
        <Button onClick={() => setCreateOpen(true)} className="ml-auto">
          <PlusIcon className="size-4" />
          Nueva tarea
        </Button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<PlusIcon className="size-5" />}
          title="El tablero está vacío"
          description="Crea la primera tarea. El backend avisará si detecta un posible duplicado antes de guardarla."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <PlusIcon className="size-4" />
              Crear tarea
            </Button>
          }
        />
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          <div className="flex min-w-max gap-3">
            {TASK_STATUSES.map((status) => {
              const columnTasks = grouped.get(status) ?? [];
              return (
                <section
                  key={status}
                  className="w-[272px] shrink-0 rounded-xl border border-line bg-surface-2/60"
                  aria-label={TASK_STATUS_LABEL[status]}
                >
                  <header className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn("size-2 rounded-full", COLUMN_TONES[status])}
                        aria-hidden="true"
                      />
                      <h2 className="text-xs font-semibold text-ink">
                        {TASK_STATUS_LABEL[status]}
                      </h2>
                      <span className="rounded-full bg-surface-3 px-1.5 font-mono text-[10px] text-muted">
                        {columnTasks.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCreateOpen(true)}
                      className="rounded-md p-1 text-faint transition-colors hover:bg-surface-3 hover:text-ink"
                      aria-label={`Crear tarea en ${TASK_STATUS_LABEL[status]}`}
                      title="Crear tarea"
                    >
                      <PlusIcon className="size-3.5" />
                    </button>
                  </header>
                  <div className="space-y-2 px-2 pb-2">
                    {columnTasks.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-line px-2 py-5 text-center text-[10px] text-faint">
                        {activeFilters
                          ? "Sin coincidencias."
                          : "Nada por aquí."}
                      </p>
                    ) : (
                      columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          projectId={projectId}
                          assigneeLabel={
                            task.assigneeId
                              ? memberLabel.get(task.assigneeId) ??
                                `Miembro ${task.assigneeId.slice(0, 8)}`
                              : "Sin asignar"
                          }
                          today={today}
                        />
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={closeCreate}
        title="Nueva tarea"
        description="Completa el contexto mínimo. Si el título se parece a otra tarea, el backend pedirá confirmación."
        size="lg"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={closeCreate}>
              Cancelar
            </Button>
            <SubmitButton
              form="create-task-form"
              pendingLabel="Creando…"
              pending={createPending}
            >
              Crear tarea
            </SubmitButton>
          </>
        }
      >
        <form
          id="create-task-form"
          action={createFormAction}
          className="space-y-4"
        >
          <input type="hidden" name="projectId" value={projectId} />
          {createState.message && !createState.ok && !createState.duplicate ? (
            <Alert tone="error" title="No pudimos crear la tarea">
              {createState.message}
            </Alert>
          ) : null}

          <FormField
            label="Título"
            htmlFor="task-title"
            required
            error={createState.fieldErrors?.title}
          >
            <Input
              id="task-title"
              name="title"
              placeholder="Implementar reintentos en el webhook de pagos"
              maxLength={200}
              required
              invalid={Boolean(createState.fieldErrors?.title)}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Tipo"
              htmlFor="task-type"
              required
              error={createState.fieldErrors?.taskType}
            >
              <Select
                id="task-type"
                name="taskType"
                defaultValue="FEATURE"
                required
              >
                {TASK_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {TASK_TYPE_LABEL[value]}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label="Prioridad"
              htmlFor="task-priority"
              required
              error={createState.fieldErrors?.priority}
            >
              <Select
                id="task-priority"
                name="priority"
                defaultValue="MEDIUM"
                required
              >
                {TASK_PRIORITIES.map((value) => (
                  <option key={value} value={value}>
                    {TASK_PRIORITY_LABEL[value]}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField
            label="Descripción"
            htmlFor="task-description"
            required
            error={createState.fieldErrors?.description}
          >
            <Textarea
              id="task-description"
              name="description"
              placeholder="Qué hay que hacer, por qué y qué debe quedar claro al terminarlo."
              rows={3}
              maxLength={10000}
              required
              invalid={Boolean(createState.fieldErrors?.description)}
            />
          </FormField>

          <FormField
            label="Criterios de aceptación"
            htmlFor="task-acceptance"
            required
            error={createState.fieldErrors?.acceptanceCriteria}
          >
            <Textarea
              id="task-acceptance"
              name="acceptanceCriteria"
              placeholder="Cómo sabremos que está terminada."
              rows={3}
              maxLength={10000}
              required
              invalid={Boolean(createState.fieldErrors?.acceptanceCriteria)}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Responsable"
              htmlFor="task-assignee"
              error={createState.fieldErrors?.assigneeId}
            >
              <Select
                id="task-assignee"
                name="assigneeId"
                defaultValue=""
                invalid={Boolean(createState.fieldErrors?.assigneeId)}
              >
                <option value="">Sin asignar</option>
                {members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label="Fecha límite"
              htmlFor="task-due"
              error={createState.fieldErrors?.dueDate}
            >
              <Input
                id="task-due"
                name="dueDate"
                type="date"
                invalid={Boolean(createState.fieldErrors?.dueDate)}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Repositorio"
              htmlFor="task-repo"
              error={createState.fieldErrors?.repositoryUrl}
              hint="Opcional, URL http(s)."
            >
              <Input
                id="task-repo"
                name="repositoryUrl"
                type="url"
                placeholder="https://github.com/…"
                maxLength={500}
                invalid={Boolean(createState.fieldErrors?.repositoryUrl)}
              />
            </FormField>
            <FormField
              label="Pull request"
              htmlFor="task-pr"
              error={createState.fieldErrors?.pullRequestUrl}
              hint="Opcional, URL http(s)."
            >
              <Input
                id="task-pr"
                name="pullRequestUrl"
                type="url"
                placeholder="https://github.com/…/pull/123"
                maxLength={500}
                invalid={Boolean(createState.fieldErrors?.pullRequestUrl)}
              />
            </FormField>
          </div>

          <FormField
            label="Dependencias"
            htmlFor="task-dependencies"
            error={createState.fieldErrors?.dependencyIds}
            hint="Opcional. Marca las tareas que deben avanzar antes que esta."
          >
            {dependencyOptions.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line px-3 py-2.5 text-[11px] text-faint">
                No hay tareas abiertas para usar como dependencia.
              </p>
            ) : (
              <div
                id="task-dependencies"
                className="hide-scrollbar max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-line bg-surface-2 p-2"
              >
                {dependencyOptions.map((task) => (
                  <Checkbox
                    key={task.id}
                    id={`dep-${task.id}`}
                    name="dependencyIds"
                    value={task.id}
                    label={
                      <span className="flex items-center gap-2">
                        <span className="line-clamp-1">{task.title}</span>
                        <span className="shrink-0 text-[10px] text-faint">
                          {TASK_STATUS_LABEL[task.status]}
                        </span>
                      </span>
                    }
                  />
                ))}
              </div>
            )}
          </FormField>
        </form>
      </Modal>

      <Modal
        open={duplicateOpen}
        onClose={cancelDuplicate}
        title="Posible duplicado"
        description="El backend encontró tareas con un título parecido. Revisa la coincidencia antes de continuar."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={cancelDuplicate}>
              Volver a editar
            </Button>
            <SubmitButton
              form="confirm-duplicate-form"
              variant="primary"
              pendingLabel="Confirmando…"
              pending={confirmPending}
            >
              Crear de todas formas
            </SubmitButton>
          </>
        }
      >
        {createState.duplicate ? (
          <div className="space-y-4">
            <Alert tone="warning" title="Coincidencias detectadas">
              La revisión vence el{" "}
              {formatDateTime(createState.duplicate.expiresAt)}. Si expira,
              vuelve a crear la tarea para revisar de nuevo.
            </Alert>
            <ul className="space-y-2">
              {createState.duplicate.similarTasks.map((similar) => (
                <li
                  key={similar.id}
                  className="rounded-xl border border-line bg-surface-2 px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-ink">{similar.title}</p>
                    <span className="shrink-0 rounded-full bg-warning-soft px-2 py-0.5 font-mono text-[10px] text-warning">
                      {formatPercent(similar.score * 100)} similar
                    </span>
                  </div>
                  <Link
                    href={`/projects/${projectId}/tasks/${similar.id}`}
                    className="mt-1 inline-flex items-center gap-1 text-[10px] text-accent hover:opacity-80"
                    target="_blank"
                  >
                    Ver tarea existente
                    <ArrowRightIcon className="size-3" />
                  </Link>
                </li>
              ))}
            </ul>
            {confirmState.message && !confirmState.ok ? (
              <Alert tone="error" title="No pudimos confirmar">
                {confirmState.message}
              </Alert>
            ) : null}
            <form id="confirm-duplicate-form" action={confirmFormAction}>
              <input type="hidden" name="projectId" value={projectId} />
              <input
                type="hidden"
                name="token"
                value={createState.duplicate.confirmationToken}
              />
              <p className="text-[11px] leading-5 text-muted">
                Confirma solo si esta tarea es distinta de las coincidencias
                mostradas.
              </p>
            </form>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
