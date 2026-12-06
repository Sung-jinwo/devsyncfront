import type { ProjectMember, Task, User } from "@/lib/types";

export function isProjectLead(user: User, members: ProjectMember[]): boolean {
  if (user.role === "ADMIN") return true;
  return members.some(
    (member) => member.userId === user.id && member.membershipRole === "LEAD",
  );
}

export function canEditTask(
  user: User,
  lead: boolean,
  task: Task,
): boolean {
  return lead || task.assigneeId === user.id;
}

export const NEXT_STATUS: Partial<Record<Task["status"], Task["status"]>> = {
  PENDING: "IN_PROGRESS",
  IN_PROGRESS: "IN_REVIEW",
  IN_REVIEW: "COMPLETED",
};

export const NEXT_STATUS_LABEL: Partial<Record<Task["status"], string>> = {
  PENDING: "Empezar tarea",
  IN_PROGRESS: "Enviar a revisión",
  IN_REVIEW: "Completar tarea",
};

export const BACK_STATUS: Partial<Record<Task["status"], Task["status"]>> = {
  IN_REVIEW: "IN_PROGRESS",
};

export const BACK_STATUS_LABEL: Partial<Record<Task["status"], string>> = {
  IN_REVIEW: "Devolver a curso",
};
