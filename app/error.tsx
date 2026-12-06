"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertIcon, ArrowRightIcon } from "@/components/icons";
import { buttonStyles } from "@/components/ui/button";

export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
          <AlertIcon className="size-5" />
        </span>
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          Algo no salió como esperábamos
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          No pudimos cargar esta sección. Puede ser un problema temporal de
          conexión con la API de DevSync.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => retry()}
            className={buttonStyles("primary", "md")}
          >
            Reintentar
          </button>
          <Link href="/dashboard" className={buttonStyles("secondary", "md")}>
            Volver al panel
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
        <p className="mt-4 text-[11px] leading-5 text-faint">
          Si el problema continúa, verifica que el backend esté corriendo en{" "}
          <code className="rounded bg-surface-3 px-1 py-0.5 font-mono text-[10px]">
            http://localhost:8080
          </code>
          .
        </p>
      </div>
    </div>
  );
}
