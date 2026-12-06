"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "@/components/icons";

function safeNext(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  if (value.startsWith("/api/")) return "/dashboard";
  return value;
}

export function LoginForm({
  next,
  expired,
  registered,
  roleChanged,
}: {
  next: string;
  expired: boolean;
  registered: boolean;
  roleChanged?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [visible, setVisible] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setFieldErrors({});
    setPending(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "same-origin",
      });

      if (!response.ok) {
        const problem = (await response.json().catch(() => null)) as
          | {
              detail?: string;
              fieldErrors?: Record<string, string>;
            }
          | null;
        setError(problem?.detail ?? "No pudimos iniciar sesión.");
        setFieldErrors(problem?.fieldErrors ?? {});
        return;
      }

      router.replace(safeNext(next));
      router.refresh();
    } catch {
      setError(
        "No pudimos conectar con el servidor. Inténtalo de nuevo en unos segundos.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <div className="mb-7">
        <p className="label-caps mb-2">Acceso</p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Vuelve a tu equipo
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-muted">
          Inicia sesión para ver proyectos, tareas y el contexto que dejaste.
        </p>
      </div>

      <div className="space-y-2.5">
        {expired ? (
          <Alert tone="warning" title="Sesión expirada" role="status">
            Por seguridad cerramos tu sesión. Vuelve a iniciar sesión para
            continuar.
          </Alert>
        ) : null}
        {registered ? (
          <Alert tone="success" title="Cuenta creada" role="status">
            Ya puedes iniciar sesión con tu correo y contraseña.
          </Alert>
        ) : null}
        {roleChanged ? (
          <Alert tone="info" title="Tu rol cambió" role="status">
            El nuevo rol se aplica al iniciar sesión de nuevo.
          </Alert>
        ) : null}
        {error ? (
          <Alert tone="error" title="No pudimos iniciar sesión">
            {error}
          </Alert>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
        <FormField
          label="Correo"
          htmlFor="email"
          required
          error={fieldErrors.email}
        >
          <div className="relative">
            <MailIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="tu@equipo.dev"
              className="pl-9"
              required
              invalid={Boolean(fieldErrors.email)}
            />
          </div>
        </FormField>

        <FormField
          label="Contraseña"
          htmlFor="password"
          required
          error={fieldErrors.password}
        >
          <div className="relative">
            <LockIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Tu contraseña"
              className="pl-9 pr-10"
              required
              invalid={Boolean(fieldErrors.password)}
            />
            <button
              type="button"
              onClick={() => setVisible((current) => !current)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted transition-colors hover:text-ink"
              aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {visible ? (
                <EyeOffIcon className="size-4" />
              ) : (
                <EyeIcon className="size-4" />
              )}
            </button>
          </div>
        </FormField>

        <Button type="submit" size="lg" className="w-full" loading={pending}>
          {pending ? "Entrando…" : "Iniciar sesión"}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        ¿Aún no tienes cuenta?{" "}
        <Link
          href="/register"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Crear una cuenta
        </Link>
      </p>
    </div>
  );
}
