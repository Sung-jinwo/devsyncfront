import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/auth";
import { getProjects } from "@/lib/data";

export const instant = false;

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser();
  const projects = await getProjects();

  return (
    <AppShell user={user} projects={projects}>
      {children}
    </AppShell>
  );
}
