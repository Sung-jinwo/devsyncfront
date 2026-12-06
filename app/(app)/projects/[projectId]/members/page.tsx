import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getMembers, getProject } from "@/lib/data";
import { getUsers } from "@/lib/users";
import { isProjectLead } from "@/lib/permissions";
import { formatDate, MEMBERSHIP_LABEL, ROLE_LABEL, shortId } from "@/lib/format";
import type { UserSummary } from "@/lib/types";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { CopyButton } from "@/components/ui/copy-button";
import {
  AddMemberDialog,
  type MemberCandidate,
} from "@/components/members/add-member-dialog";
import { RemoveMemberButton } from "@/components/members/remove-member-button";
import { InfoIcon, MembersIcon, ShieldIcon } from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const metadata: Metadata = { title: "Miembros" };
export const instant = false;

export default async function MembersPage({
  params,
}: PageProps<"/projects/[projectId]/members">) {
  const { projectId } = await params;
  requireUuid(projectId);
  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);
  if (!project) notFound();

  const members = await getMembers(projectId);
  const lead = isProjectLead(user, members);
  const isAdmin = user.role === "ADMIN";

  let candidates: MemberCandidate[] = [];
  let userById = new Map<string, UserSummary>();
  if (isAdmin) {
    try {
      const users = await getUsers();
      userById = new Map(users.map((candidate) => [candidate.id, candidate]));
      const memberIds = new Set(members.map((member) => member.userId));
      candidates = users
        .filter((candidate) => !memberIds.has(candidate.id))
        .map((candidate) => ({
          id: candidate.id,
          displayName: candidate.displayName,
          email: candidate.email,
          role: candidate.role,
        }));
    } catch {
      candidates = [];
    }
  }

  const currentMember = members.find((member) => member.userId === user.id);
  const leads = members.filter((member) => member.membershipRole === "LEAD").length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="neutral" dot>
            {members.length} {members.length === 1 ? "miembro" : "miembros"}
          </Badge>
        }
        title="Miembros"
        description="Quién tiene acceso al proyecto y con qué rol. Solo los líderes pueden añadir o retirar miembros."
        actions={
          lead ? (
            <AddMemberDialog
              projectId={projectId}
              candidates={candidates}
              isAdmin={isAdmin}
            />
          ) : null
        }
      />

      {!lead ? (
        <Alert tone="info" title="Vista de solo lectura">
          Necesitas ser líder del proyecto para gestionar miembros. Si necesitas
          acceso, pídeselo a un líder o a un administrador.
        </Alert>
      ) : null}

      {!isAdmin ? (
        <Alert tone="warning" title="Nombres limitados por el backend">
          El endpoint de usuarios exige rol Administrador. Como líder puedes ver
          tu propio nombre y el UUID de cada miembro, pero no sus nombres ni
          correos. Comparte tu ID con el líder para que pueda añadirte.
        </Alert>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <PanelHeader
            title="Equipo del proyecto"
            description={`${leads} ${leads === 1 ? "líder" : "líderes"} · ${members.length - leads} ${members.length - leads === 1 ? "miembro" : "miembros"}`}
            icon={<MembersIcon className="size-4" />}
          />
          {members.length === 0 ? (
            <PanelBody>
              <EmptyState
                icon={<MembersIcon className="size-5" />}
                title="Sin miembros todavía"
                description="Añade a la primera persona para que pueda ver el proyecto."
              />
            </PanelBody>
          ) : (
            <ul className="divide-y divide-line">
              {members.map((member) => {
                const isSelf = member.userId === user.id;
                const known = userById.get(member.userId);
                const label = isSelf
                  ? user.displayName
                  : known?.displayName ?? `Miembro ${shortId(member.userId)}`;
                const email = isSelf ? user.email : known?.email;
                const role = isSelf ? user.role : known?.role;
                return (
                  <li
                    key={member.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5"
                  >
                    <Avatar name={label} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-medium text-ink">
                          {label}
                        </p>
                        {isSelf ? <Badge tone="info">Tú</Badge> : null}
                        {member.membershipRole === "LEAD" ? (
                          <Badge tone="accent">Líder</Badge>
                        ) : null}
                        {role ? (
                          <span className="text-[10px] uppercase tracking-wider text-faint">
                            {ROLE_LABEL[role]}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted">
                        {email ?? `ID ${member.userId}`}
                      </p>
                      <p className="mt-0.5 text-[10px] text-faint">
                        Se unió el {formatDate(member.joinedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="hidden font-mono text-[10px] text-faint sm:inline">
                        {shortId(member.userId)}
                      </span>
                      <CopyButton
                        value={member.userId}
                        compact
                        label="Copiar UUID"
                      />
                      {lead ? (
                        <RemoveMemberButton
                          projectId={projectId}
                          userId={member.userId}
                          memberLabel={label}
                          isSelf={isSelf}
                        />
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <div className="space-y-4">
          <Panel>
            <PanelHeader
              title="Tu identidad"
              description="Comparte este UUID con un líder para que pueda añadirte."
              icon={<ShieldIcon className="size-4" />}
            />
            <PanelBody className="space-y-3">
              <div className="flex items-center gap-2.5">
                <Avatar name={user.displayName} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {user.displayName}
                  </p>
                  <p className="truncate text-[11px] text-muted">{user.email}</p>
                </div>
              </div>
              <div className="rounded-lg border border-line bg-surface-2 px-3 py-2">
                <p className="label-caps mb-1">UUID</p>
                <p className="break-all font-mono text-[11px] leading-5 text-ink-soft">
                  {user.id}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton value={user.id} label="Copiar mi ID" />
                <Badge tone="neutral">{ROLE_LABEL[user.role]}</Badge>
                {currentMember ? (
                  <Badge tone={currentMember.membershipRole === "LEAD" ? "accent" : "neutral"}>
                    {MEMBERSHIP_LABEL[currentMember.membershipRole]}
                  </Badge>
                ) : null}
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelBody className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-ink">
                <InfoIcon className="size-4 text-info" />
                Reglas de membresía
              </div>
              <ul className="space-y-1.5 text-[11px] leading-5 text-muted">
                <li>· Solo un líder del proyecto o un administrador puede añadir miembros.</li>
                <li>· El backend exige que el usuario exista y no pertenezca ya al proyecto.</li>
                <li>· El proyecto debe conservar al menos un líder.</li>
                <li>· Los administradores ven todos los proyectos sin necesidad de membresía.</li>
              </ul>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
