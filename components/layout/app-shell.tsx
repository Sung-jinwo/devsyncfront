"use client";

import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { ROLE_LABEL } from "@/lib/format";
import type { Project, Role } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  AdminIcon,
  DashboardIcon,
  LogoutIcon,
  MenuIcon,
  PlusIcon,
  ProjectsIcon,
  XIcon,
} from "@/components/icons";

interface ShellUser {
  id: string;
  displayName: string;
  email: string;
  role: Role;
}

const MAIN_NAV: Array<{
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  exact?: boolean;
  adminOnly?: boolean;
}> = [
  { href: "/dashboard", label: "Panel", icon: DashboardIcon, exact: true },
  { href: "/projects", label: "Proyectos", icon: ProjectsIcon },
  { href: "/admin/users", label: "Administración", icon: AdminIcon, adminOnly: true },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({
  user,
  projects,
  pathname,
  onNavigate,
}: {
  user: ShellUser;
  projects: Project[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const visibleProjects = projects.slice(0, 7);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="inline-flex items-center gap-2.5 text-ink"
          aria-label="DevSync — Panel"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-ink">
            <svg viewBox="0 0 32 32" className="size-5" fill="none" aria-hidden="true">
              <path
                d="M8 22V10h6.4c3.4 0 5.6 2 5.6 5.1S17.8 20.2 14.4 20.2H11V22H8Z"
                fill="currentColor"
              />
              <circle cx="24" cy="10.5" r="2.5" fill="currentColor" opacity="0.7" />
            </svg>
          </span>
          <span>
            <span className="block text-sm font-semibold leading-tight tracking-tight">
              DevSync
            </span>
            <span className="block text-[10px] uppercase tracking-[0.14em] text-faint">
              Team workspace
            </span>
          </span>
        </Link>
      </div>

      <nav className="px-3" aria-label="Navegación principal">
        <p className="label-caps px-2.5 pb-2 pt-2">Espacio de trabajo</p>
        <ul className="space-y-0.5">
          {MAIN_NAV.filter(
            (item) => !item.adminOnly || user.role === "ADMIN",
          ).map((item) => {
            const active = isActive(pathname, item.href, item.exact);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-accent-soft text-ink"
                      : "text-muted hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-lg border transition-colors",
                      active
                        ? "border-accent/30 bg-accent text-accent-ink"
                        : "border-line bg-surface text-muted group-hover:text-ink",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-6 min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="flex items-center justify-between px-2.5 pb-2">
          <p className="label-caps">Proyectos</p>
          <Link
            href="/projects"
            onClick={onNavigate}
            className="rounded-md p-1 text-faint transition-colors hover:bg-surface-2 hover:text-ink"
            aria-label="Ver todos los proyectos"
            title="Ver todos los proyectos"
          >
            <PlusIcon className="size-3.5" />
          </Link>
        </div>
        {visibleProjects.length === 0 ? (
          <p className="px-2.5 text-[11px] leading-5 text-faint">
            Aún no perteneces a ningún proyecto.
          </p>
        ) : (
          <ul className="space-y-0.5">
            {visibleProjects.map((project) => {
              const active =
                pathname === `/projects/${project.id}` ||
                pathname.startsWith(`/projects/${project.id}/`);
              return (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                      active
                        ? "bg-surface-3 text-ink"
                        : "text-muted hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        active ? "bg-accent" : "bg-line-strong",
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{project.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {projects.length > visibleProjects.length ? (
          <Link
            href="/projects"
            onClick={onNavigate}
            className="mt-1 block px-2.5 text-[11px] text-faint transition-colors hover:text-ink"
          >
            +{projects.length - visibleProjects.length} más
          </Link>
        ) : null}
      </div>

      <div className="border-t border-line p-3">
        <div className="rounded-xl border border-line bg-surface-2 p-2.5">
          <div className="flex items-center gap-2.5">
            <Avatar name={user.displayName} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">
                {user.displayName}
              </p>
              <p className="truncate text-[10px] text-faint">{user.email}</p>
            </div>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
              >
                <LogoutIcon className="size-3.5" />
              </button>
            </form>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <Badge tone={user.role === "ADMIN" ? "accent" : "neutral"}>
              {ROLE_LABEL[user.role]}
            </Badge>
            <span className="font-mono text-[9px] uppercase tracking-wider text-faint">
              {user.id.slice(0, 8)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function sectionTitle(pathname: string, projects: Project[]): string {
  if (pathname.startsWith("/admin")) return "Administración";
  if (pathname === "/dashboard") return "Panel";
  if (pathname === "/projects") return "Proyectos";
  if (pathname.startsWith("/projects/")) {
    const match = projects.find(
      (project) =>
        pathname === `/projects/${project.id}` ||
        pathname.startsWith(`/projects/${project.id}/`),
    );
    return match?.name ?? "Proyecto";
  }
  return "DevSync";
}

export function AppShell({
  user,
  projects,
  children,
}: {
  user: ShellUser;
  projects: Project[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-[264px] shrink-0 border-r border-line bg-surface/80 backdrop-blur-xl lg:block">
        <SidebarContent user={user} projects={projects} pathname={pathname} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
          />
          <div className="animate-scale-in absolute inset-y-0 left-0 w-[min(84vw,300px)] border-r border-line bg-surface shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
              aria-label="Cerrar menú"
            >
              <XIcon className="size-4" />
            </button>
            <SidebarContent
              user={user}
              projects={projects}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-line bg-surface p-2 text-muted transition-colors hover:text-ink lg:hidden"
            aria-label="Abrir menú"
            aria-expanded={mobileOpen}
          >
            <MenuIcon className="size-4" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-muted">
              <span className="text-faint">DevSync</span>
              <span className="mx-1.5 text-faint">/</span>
              <span className="text-ink">{sectionTitle(pathname, projects)}</span>
            </p>
          </div>

          <ThemeToggle />
          <div className="hidden items-center gap-2 rounded-xl border border-line bg-surface px-2 py-1.5 sm:flex">
            <Avatar name={user.displayName} size="xs" />
            <div className="pr-1">
              <p className="text-[11px] font-semibold leading-tight text-ink">
                {user.displayName}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-faint">
                {ROLE_LABEL[user.role]}
              </p>
            </div>
          </div>
          <form action="/api/auth/logout" method="post" className="sm:hidden">
            <button
              type="submit"
              className="rounded-lg border border-line bg-surface p-2 text-muted transition-colors hover:text-danger"
              aria-label="Cerrar sesión"
            >
              <LogoutIcon className="size-4" />
            </button>
          </form>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
