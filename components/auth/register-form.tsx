"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import {
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "@/components/icons";
import { cn } from "@/lib/cn";

const RULES = [
  {
    label: "Entre 12 y 72 caracteres",
    test: (value: string) => value.length >= 12 && value.length <= 72,
  },
  {
    label: "Al menos una mayúscula",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    label: "Al menos una minúscula",
    test: (value: string) => /[a-z]/.test(value),
  },
  {
    label: "Al menos un número",
    test: (value: string) => /\d/.test(value),
  },
];

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const passwordsMatch = password.length > 0 && password === confirmation;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setFieldErrors({});

    const form = new FormData(event.currentTarget);
    const displayName = String(form.get("displayName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const value = String(form.get("password") ?? "");

    if (value !== confirmation) {
      setFieldErrors({
        confirmPassword: "Las contraseñas no coinciden.",
      });
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ displayName, email, password: value }),
        credentials: "same-origin",
      });

      const data = (await response.json().catch(() => null)) as
        | {
            detail?: string;
            fieldErrors?: Record<string, string>;
            autoLogin?: boolean;
          }
        | null;

      if (!response.ok) {
        setError(data?.detail ?? "No pudimos crear la cuenta.");
        setFieldErrors(data?.fieldErrors ?? {});
        return;
      }

      if (data?.autoLogin) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      router.replace("/login?registered=1");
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
        <p className="label-caps mb-2">Nueva cuenta</p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Empieza con DevSync
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-muted">
          Crea tu cuenta para coordinar proyectos y mantener el contexto del
          equipo.
        </p>
      </div>

      {error ? (
        <Alert tone="error" title="No pudimos crear la cuenta" className="mb-4">
          {error}
        </Alert>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <FormField
          label="Nombre"
          htmlFor="displayName"
          required
          error={fieldErrors.displayName}
        >
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="displayName"
              name="displayName"
              autoComplete="name"
              placeholder="Cómo te llamas"
              className="pl-9"
              maxLength={120}
              required
              invalid={Boolean(fieldErrors.displayName)}
            />
          </div>
        </FormField>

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
              autoComplete="new-password"
              placeholder="Crea una contraseña"
              className="pl-9 pr-10"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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

        <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-line bg-surface-2 px-3 py-2.5 sm:grid-cols-2">
          {RULES.map((rule) => {
            const passed = rule.test(password);
            return (
              <span
                key={rule.label}
                className={cn(
                  "flex items-center gap-1.5 text-[11px] transition-colors",
                  passed ? "text-success" : "text-muted",
                )}
              >
                <span
                  className={cn(
                    "flex size-3.5 items-center justify-center rounded-full border",
                    passed
                      ? "border-success/40 bg-success-soft"
                      : "border-line-strong",
                  )}
                >
                  {passed ? <CheckIcon className="size-2.5" /> : null}
                </span>
                {rule.label}
              </span>
            );
          })}
        </div>

        <FormField
          label="Confirmar contraseña"
          htmlFor="confirmPassword"
          required
          error={fieldErrors.confirmPassword}
        >
          <div className="relative">
            <LockIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={visible ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repite la contraseña"
              className="pl-9"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              required
              invalid={Boolean(fieldErrors.confirmPassword)}
            />
            {passwordsMatch ? (
              <CheckIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-success" />
            ) : null}
          </div>
        </FormField>

        <Button type="submit" size="lg" className="w-full" loading={pending}>
          {pending ? "Creando cuenta…" : "Crear cuenta"}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link
          href="/login"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Iniciar sesión
        </Link>
      </p>
      <p className="mt-2 text-center text-[11px] leading-5 text-faint">
        Las cuentas nuevas se crean con rol Desarrollador. Un administrador puede
        cambiar tu rol después.
      </p>
    </div>
  );
}
