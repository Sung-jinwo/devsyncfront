"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { backendPatch, backendPost, backendRequest } from "@/lib/api";
import { errorState, type FormState } from "@/lib/action-state";
import { isHttpUrl, isISODate, isUUID } from "@/lib/format";
import { textField, uuidListField } from "@/lib/form-data";
import {
  TASK_PRIORITIES,
  TASK_TYPES,
  type DuplicateWarning,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type TaskType,
} from "@/lib/types";

const TASK_STATUSES: TaskStatus[] = [
  "PENDING",
  "IN_PROGRESS",
  "IN_REVIEW",
  "COMPLETED",
];

function revalidateTask(projectId: string, taskId?: string) {
  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/tasks`);
  if (taskId) revalidatePath(`/projects/${projectId}/tasks/${taskId}`);
  revalidatePath("/dashboard");
}

export async function createTaskAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const title = textField(formData, "title");
  const description = textField(formData, "description");
  const taskType = textField(formData, "taskType");
  const acceptanceCriteria = textField(formData, "acceptanceCriteria");
  const priority = textField(formData, "priority");
  const assigneeId = textField(formData, "assigneeId");
  const dueDate = textField(formData, "dueDate");
  const repositoryUrl = textField(formData, "repositoryUrl");
  const pullRequestUrl = textField(formData, "pullRequestUrl");
  const dependencyIds = uuidListField(formData, "dependencyIds");

  const fieldErrors: Record<string, string> = {};
  if (!projectId) fieldErrors.projectId = "Proyecto no válido.";
  if (!title) fieldErrors.title = "El título es obligatorio.";
  else if (title.length > 200) {
    fieldErrors.title = "El título no puede superar 200 caracteres.";
  }
  if (!description) fieldErrors.description = "La descripción es obligatoria.";
  else if (description.length > 10000) {
    fieldErrors.description = "La descripción no puede superar 10000 caracteres.";
  }
  if (!TASK_TYPES.includes(taskType as TaskType)) {
    fieldErrors.taskType = "Selecciona un tipo de tarea válido.";
  }
  if (!acceptanceCriteria) {
    fieldErrors.acceptanceCriteria = "Los criterios de aceptación son obligatorios.";
  } else if (acceptanceCriteria.length > 10000) {
    fieldErrors.acceptanceCriteria =
      "Los criterios no pueden superar 10000 caracteres.";
  }
  if (!TASK_PRIORITIES.includes(priority as TaskPriority)) {
    fieldErrors.priority = "Selecciona una prioridad válida.";
  }
  if (assigneeId && !isUUID(assigneeId)) {
    fieldErrors.assigneeId = "El responsable debe ser un UUID válido.";
  }
  if (dueDate && !isISODate(dueDate)) {
    fieldErrors.dueDate = "La fecha límite no es válida.";
  }
  if (repositoryUrl && (!isHttpUrl(repositoryUrl) || repositoryUrl.length > 500)) {
    fieldErrors.repositoryUrl = "Escribe una URL http(s) válida.";
  }
  if (
    pullRequestUrl &&
    (!isHttpUrl(pullRequestUrl) || pullRequestUrl.length > 500)
  ) {
    fieldErrors.pullRequestUrl = "Escribe una URL http(s) válida.";
  }
  if (dependencyIds.some((dependency) => !isUUID(dependency))) {
    fieldErrors.dependencyIds = "Hay una dependencia con un UUID inválido.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
  }

  let result: { status: number; data: unknown };
  try {
    result = await backendRequest<unknown>(
      `/api/v1/projects/${projectId}/tasks`,
      {
        method: "POST",
        body: {
          title,
          description,
          taskType,
          acceptanceCriteria,
          priority,
          assigneeId: assigneeId || null,
          dueDate: dueDate || null,
          repositoryUrl: repositoryUrl || null,
          pullRequestUrl: pullRequestUrl || null,
          dependencyIds,
        },
      },
    );
  } catch (error) {
    return errorState(error);
  }

  if (result.status === 202) {
    const warning = result.data as DuplicateWarning;
    return {
      ok: false,
      message:
        "Encontramos tareas similares. Revisa la coincidencia antes de crear otra.",
      duplicate: warning,
    };
  }

  const task = result.data as Task;
  revalidateTask(projectId);
  redirect(`/projects/${projectId}/tasks/${task.id}?created=1`);
}

export async function confirmDuplicateAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const token = textField(formData, "token");

  if (!projectId || !token) {
    return { ok: false, message: "La confirmación de duplicado no es válida." };
  }

  let task: Task;
  try {
    task = await backendPost<Task>(
      `/api/v1/projects/${projectId}/tasks/duplicate-reviews/${encodeURIComponent(token)}/confirm`,
    );
  } catch (error) {
    return errorState(error);
  }

  revalidateTask(projectId);
  redirect(`/projects/${projectId}/tasks/${task.id}?created=1`);
}

export async function changeTaskStatusAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const taskId = textField(formData, "taskId");
  const status = textField(formData, "status");

  if (!projectId || !taskId) {
    return { ok: false, message: "No pudimos identificar la tarea." };
  }
  if (!TASK_STATUSES.includes(status as TaskStatus)) {
    return { ok: false, message: "Ese cambio de estado no está permitido." };
  }

  try {
    await backendPatch<Task>(
      `/api/v1/projects/${projectId}/tasks/${taskId}/status`,
      { status },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidateTask(projectId, taskId);
  return { ok: true, message: "Estado de la tarea actualizado." };
}

export async function blockTaskAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const taskId = textField(formData, "taskId");
  const reason = textField(formData, "reason");
  const supportUserId = textField(formData, "supportUserId");

  const fieldErrors: Record<string, string> = {};
  if (!projectId || !taskId) {
    return { ok: false, message: "No pudimos identificar la tarea." };
  }
  if (!reason) fieldErrors.reason = "Explica qué está bloqueando la tarea.";
  else if (reason.length > 5000) {
    fieldErrors.reason = "El motivo no puede superar 5000 caracteres.";
  }
  if (supportUserId && !isUUID(supportUserId)) {
    fieldErrors.supportUserId = "El apoyo debe ser un UUID válido.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
  }

  try {
    await backendPost<Task>(
      `/api/v1/projects/${projectId}/tasks/${taskId}/block`,
      { reason, supportUserId: supportUserId || null },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidateTask(projectId, taskId);
  return { ok: true, message: "La tarea quedó bloqueada." };
}

export async function resolveBlockAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const taskId = textField(formData, "taskId");
  const solution = textField(formData, "solution");

  const fieldErrors: Record<string, string> = {};
  if (!projectId || !taskId) {
    return { ok: false, message: "No pudimos identificar la tarea." };
  }
  if (!solution) fieldErrors.solution = "Describe cómo se resolvió el bloqueo.";
  else if (solution.length > 5000) {
    fieldErrors.solution = "La solución no puede superar 5000 caracteres.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
  }

  try {
    await backendPost<Task>(
      `/api/v1/projects/${projectId}/tasks/${taskId}/resolve-block`,
      { solution },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidateTask(projectId, taskId);
  return { ok: true, message: "Bloqueo resuelto. La tarea vuelve a estar en curso." };
}
