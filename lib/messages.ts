const MESSAGES: Record<string, string> = {
  authentication_required: "Tu sesión expiró. Vuelve a iniciar sesión.",
  invalid_token: "Tu sesión ya no es válida. Vuelve a iniciar sesión.",
  invalid_credentials: "El correo o la contraseña no son correctos.",
  email_already_registered: "Ese correo ya está registrado.",
  validation_failed: "Revisa los campos marcados e inténtalo de nuevo.",
  data_conflict: "El cambio entra en conflicto con datos existentes.",
  access_denied: "No tienes permisos para realizar esta acción.",
  admin_required: "Necesitas permisos de administrador.",
  project_creation_forbidden:
    "Solo un líder o un administrador puede crear proyectos.",
  project_access_denied: "No tienes acceso a este proyecto.",
  project_not_found: "El proyecto no existe o ya no está disponible.",
  user_not_found: "El usuario indicado no existe.",
  membership_already_exists: "Ese usuario ya pertenece al proyecto.",
  membership_not_found: "La membresía indicada no existe.",
  last_project_lead: "El proyecto debe conservar al menos un líder.",
  task_not_found: "La tarea no existe o fue eliminada.",
  invalid_task_transition: "Ese cambio de estado no está permitido.",
  use_block_operation:
    "Para bloquear una tarea debes indicar el motivo en el formulario de bloqueo.",
  task_completion_forbidden: "Solo un líder del proyecto puede completar tareas.",
  task_update_forbidden:
    "Solo el responsable de la tarea o un líder puede actualizarla.",
  task_not_blocked: "La tarea no está bloqueada actualmente.",
  open_blocker_not_found: "No encontramos un bloqueo activo para esta tarea.",
  invalid_task_assignee: "El responsable debe pertenecer al proyecto.",
  invalid_support_user: "La persona de apoyo debe pertenecer al proyecto.",
  invalid_task_dependency:
    "Las dependencias deben ser tareas del mismo proyecto.",
  duplicate_task_dependency: "No puedes repetir una dependencia.",
  duplicate_review_not_found: "La revisión de duplicado no existe.",
  duplicate_review_forbidden: "Solo quien solicitó la revisión puede confirmarla.",
  duplicate_review_already_used: "Esta revisión de duplicado ya fue utilizada.",
  duplicate_review_expired:
    "La confirmación de duplicado expiró. Vuelve a crear la tarea para revisarla de nuevo.",
  daily_already_exists: "Ya existe un daily tuyo para esa fecha.",
  decision_not_found: "La decisión no existe.",
  invalid_date_range: "La fecha final no puede ser anterior a la inicial.",
  backend_unavailable:
    "No pudimos conectar con la API de DevSync. Verifica que el backend esté corriendo en http://localhost:8080.",
  invalid_json: "La petición no tiene un formato válido.",
};

export function messageForCode(
  code: string | undefined,
  fallback?: string,
): string {
  if (code && MESSAGES[code]) return MESSAGES[code];
  return fallback?.trim() || "No se pudo completar la operación.";
}

export const FIELD_LABELS: Record<string, string> = {
  email: "Correo",
  password: "Contraseña",
  displayName: "Nombre",
  name: "Nombre",
  description: "Descripción",
  title: "Título",
  taskType: "Tipo de tarea",
  acceptanceCriteria: "Criterios de aceptación",
  priority: "Prioridad",
  assigneeId: "Responsable",
  dueDate: "Fecha límite",
  repositoryUrl: "Repositorio",
  pullRequestUrl: "Pull request",
  dependencyIds: "Dependencias",
  reason: "Motivo del bloqueo",
  supportUserId: "Apoyo",
  solution: "Solución",
  updateDate: "Fecha",
  completedWork: "Trabajo realizado",
  plannedWork: "Siguiente trabajo",
  blockers: "Bloqueos",
  supportNeeded: "Apoyo necesario",
  context: "Contexto",
  alternatives: "Alternativas",
  decision: "Decisión",
  justification: "Justificación",
  userId: "Usuario",
  membershipRole: "Rol en el proyecto",
  role: "Rol",
  question: "Pregunta",
};

export function labelForField(field: string): string {
  return FIELD_LABELS[field] ?? field;
}
