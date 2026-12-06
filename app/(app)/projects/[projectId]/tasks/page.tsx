import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getMembers, getProject, getTasks } from "@/lib/data";
import { getUserDirectory, labelForUserId } from "@/lib/users";
import { todayISO } from "@/lib/dates";
import { pluralize } from "@/lib/format";
import { PageHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/feedback";
import {
  TaskBoard,
  type BoardMember,
} from "@/components/tasks/task-board";
import { InfoIcon } from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const metadata: Metadata = { title: "Tablero" };
export const instant = false;

export default async function TasksPage({
  params,
  searchParams,
}: PageProps<"/projects/[projectId]/tasks">) {
  const { projectId } = await params;
  requireUuid(projectId);
  const query = await searchParams;
  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);
  if (!project) notFound();

  const today = await todayISO();
  const [tasks, members, directory] = await Promise.all([
    getTasks(projectId),
    getMembers(projectId),
    getUserDirectory(user),
  ]);

  const boardMembers: BoardMember[] = members.map((member) => ({
    userId: member.userId,
    label:
      member.userId === user.id
        ? `${user.displayName} (tú)`
        : labelForUserId(directory, member.userId),
    membershipRole: member.membershipRole,
  }));

  const blocked = tasks.filter((task) => task.status === "BLOCKED").length;
  const autoOpen = query.new === "1";

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral" dot>
              {pluralize(tasks.length, "tarea", "tareas")}
            </Badge>
            {blocked > 0 ? (
              <Badge tone="danger" dot>
                {blocked} bloqueada{blocked === 1 ? "" : "s"}
              </Badge>
            ) : null}
          </div>
        }
        title="Tablero"
        description="Mueve el trabajo por estados. El backend decide qué transiciones y permisos son válidos; la interfaz te muestra las acciones disponibles."
      />

      <Alert tone="info" title="Reglas del flujo">
        <span className="inline-flex items-start gap-1.5">
          <InfoIcon className="mt-0.5 size-3.5 shrink-0" />
          Solo la persona responsable o un líder puede mover una tarea. Para
          completarla hace falta ser líder. Bloquear una tarea requiere un
          motivo y la devuelve a “En curso” cuando se resuelve.
        </span>
      </Alert>

      <TaskBoard
        projectId={projectId}
        tasks={tasks}
        members={boardMembers}
        today={today}
        autoOpen={autoOpen}
      />
    </div>
  );
}
