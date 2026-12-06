import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getUsers } from "@/lib/users";
import { ROLE_LABEL } from "@/lib/format";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { buttonStyles } from "@/components/ui/button";
import { RoleControl } from "@/components/admin/role-control";
import {
  AdminIcon,
  ArrowRightIcon,
  InfoIcon,
  ShieldIcon,
} from "@/components/icons";

export const metadata: Metadata = { title: "Administración de usuarios" };
export const instant = false;

export default async function AdminUsersPage() {
  const user = await requireUser();

  if (user.role !== "ADMIN") {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow={<Badge tone="warning">Acceso restringido</Badge>}
          title="Administración"
          description="Esta sección requiere rol Administrador."
        />
        <Panel>
          <PanelBody>
            <EmptyState
              icon={<ShieldIcon className="size-5" />}
              title="No tienes permisos de administrador"
              description="El backend rechaza el listado de usuarios y cambios de rol para cualquier otro rol. Pide a un administrador que te asigne el rol si lo necesitas."
              action={
                <Link href="/dashboard" className={buttonStyles("secondary", "md")}>
                  Volver al panel
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              }
            />
          </PanelBody>
        </Panel>
      </div>
    );
  }

  const users = await getUsers().catch(() => []);
  const counts = users.reduce(
    (accumulator, item) => {
      accumulator[item.role] += 1;
      if (item.active) accumulator.active += 1;
      return accumulator;
    },
    { ADMIN: 0, LEAD: 0, DEVELOPER: 0, active: 0 },
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent" dot>
              Administrador
            </Badge>
            <Badge tone="neutral">{users.length} cuentas</Badge>
          </div>
        }
        title="Usuarios y roles"
        description="Los administradores ven todas las cuentas y pueden cambiar roles. El cambio se aplica al iniciar sesión de nuevo porque el rol viaja dentro del JWT."
        actions={
          <Link href="/projects" className={buttonStyles("secondary", "md")}>
            Ver proyectos
            <ArrowRightIcon className="size-3.5" />
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ["Administradores", counts.ADMIN],
            ["Líderes", counts.LEAD],
            ["Desarrolladores", counts.DEVELOPER],
            ["Cuentas activas", counts.active],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="surface-card p-4">
            <p className="label-caps">{label}</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-ink">
              {value}
            </p>
          </div>
        ))}
      </div>

      <Alert tone="warning" title="El JWT conserva el rol anterior">
        Si cambias el rol de alguien, su sesión actual seguirá mostrando el rol
        anterior hasta que vuelva a iniciar sesión. Si te cambias el rol a ti
        mismo, DevSync cerrará tu sesión automáticamente.
      </Alert>

      <Panel>
        <PanelHeader
          title="Directorio de cuentas"
          description="Solo disponible para administradores."
          icon={<AdminIcon className="size-4" />}
          action={<Badge tone="neutral">{users.length}</Badge>}
        />
        {users.length === 0 ? (
          <PanelBody>
            <EmptyState
              icon={<AdminIcon className="size-5" />}
              title="No pudimos cargar los usuarios"
              description="La API respondió sin cuentas o no está disponible. Verifica el backend y vuelve a intentar."
            />
          </PanelBody>
        ) : (
          <ul className="divide-y divide-line">
            {users.map((item) => {
              const isSelf = item.id === user.id;
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5"
                >
                  <Avatar name={item.displayName} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-medium text-ink">
                        {item.displayName}
                      </p>
                      {isSelf ? <Badge tone="info">Tú</Badge> : null}
                      {!item.active ? (
                        <Badge tone="warning">Inactiva</Badge>
                      ) : null}
                    </div>
                    <p className="truncate text-[11px] text-muted">
                      {item.email}
                    </p>
                    <p className="font-mono text-[10px] text-faint">
                      {item.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        item.role === "ADMIN"
                          ? "accent"
                          : item.role === "LEAD"
                            ? "info"
                            : "neutral"
                      }
                    >
                      {ROLE_LABEL[item.role]}
                    </Badge>
                    <RoleControl
                      userId={item.id}
                      role={item.role}
                      isSelf={isSelf}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="border-t border-line bg-surface-2/60 px-4 py-3 sm:px-5">
          <p className="flex items-start gap-1.5 text-[11px] leading-5 text-muted">
            <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-info" />
            El registro público siempre crea cuentas con rol Desarrollador. El
            primer administrador debe promoverse directamente en la base de
            datos.
          </p>
        </div>
      </Panel>
    </div>
  );
}
