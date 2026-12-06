import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export const instant = false;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const next = first(params.next) ?? "/dashboard";
  const expired = first(params.expired) === "1";
  const registered = first(params.registered) === "1";
  const roleChanged = first(params.roleChanged) === "1";

  return (
    <AuthShell>
      <LoginForm
        next={next}
        expired={expired}
        registered={registered}
        roleChanged={roleChanged}
      />
    </AuthShell>
  );
}
