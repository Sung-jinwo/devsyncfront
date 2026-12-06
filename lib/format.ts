import type {
  MembershipRole,
  Role,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "@/lib/types";

const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value;
  return `${Number(day)} ${MONTHS[Number(month) - 1] ?? month} ${year}`;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const [datePart, timePart = ""] = value.split("T");
  const time = timePart.slice(0, 5);
  return `${formatDate(datePart)}${time ? `, ${time} UTC` : ""}`;
}

export function formatShortDate(value?: string | null): string {
  if (!value) return "—";
  const [, month, day] = value.slice(0, 10).split("-");
  if (!month || !day) return value;
  return `${Number(day)} ${MONTHS[Number(month) - 1] ?? month}`;
}

export function formatPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}%`;
}

export function initials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return "?";
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function shortId(value?: string | null): string {
  if (!value) return "—";
  return value.slice(0, 8).toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function isISODate(value: string | undefined | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export function isUUID(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  PENDING: "Pendiente",
  IN_PROGRESS: "En curso",
  IN_REVIEW: "En revisión",
  COMPLETED: "Completada",
  BLOCKED: "Bloqueada",
};

export const TASK_STATUS_DESCRIPTION: Record<TaskStatus, string> = {
  PENDING: "Lista para empezar",
  IN_PROGRESS: "El equipo está trabajando en ella",
  IN_REVIEW: "Esperando revisión",
  COMPLETED: "Trabajo terminado",
  BLOCKED: "Necesita desbloquearse",
};

export const TASK_PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: "Baja",
  MEDIUM: "Media",
  HIGH: "Alta",
  URGENT: "Urgente",
};

export const TASK_TYPE_LABEL: Record<TaskType, string> = {
  FEATURE: "Funcionalidad",
  BUG: "Error",
  REFACTOR: "Refactor",
  TESTING: "Pruebas",
  DOCUMENTATION: "Documentación",
};

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Administrador",
  LEAD: "Líder",
  DEVELOPER: "Desarrollador",
};

export const MEMBERSHIP_LABEL: Record<MembershipRole, string> = {
  LEAD: "Líder del proyecto",
  MEMBER: "Miembro",
};

export const ACTIVITY_LABEL: Record<string, string> = {
  CREATED: "Tarea creada",
  STATUS_CHANGED: "Estado actualizado",
  BLOCKED: "Tarea bloqueada",
  BLOCK_RESOLVED: "Bloqueo resuelto",
};

export function activityDetails(details?: string | null): string {
  if (!details) return "Sin detalles.";
  const transition = details.match(/^([A-Z_]+) -> ([A-Z_]+)$/);
  if (transition) {
    const from = transition[1] as TaskStatus;
    const to = transition[2] as TaskStatus;
    return `${TASK_STATUS_LABEL[from] ?? from} → ${TASK_STATUS_LABEL[to] ?? to}`;
  }
  return details;
}

export function pluralize(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function dueLabel(
  dueDate: string | null | undefined,
  today: string,
): { label: string; overdue: boolean; soon: boolean } | null {
  if (!dueDate) return null;
  if (dueDate < today) {
    return { label: `Venció el ${formatShortDate(dueDate)}`, overdue: true, soon: false };
  }
  if (dueDate === today) {
    return { label: "Vence hoy", overdue: false, soon: true };
  }
  const diff = diffInDays(today, dueDate);
  if (diff === 1) {
    return { label: "Vence mañana", overdue: false, soon: true };
  }
  if (diff <= 7) {
    return { label: `Vence en ${diff} días`, overdue: false, soon: true };
  }
  return { label: `Vence el ${formatShortDate(dueDate)}`, overdue: false, soon: false };
}

function diffInDays(from: string, to: string): number {
  const fromMs = isoToUtcMs(from);
  const toMs = isoToUtcMs(to);
  return Math.round((toMs - fromMs) / 86_400_000);
}

function isoToUtcMs(value: string): number {
  const [year, month, day] = value.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}
