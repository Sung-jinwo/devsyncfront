import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/icons";
import {
  AssistantIcon,
  BoardIcon,
  DailyIcon,
  DecisionsIcon,
} from "@/components/icons";

const FEATURES = [
  {
    icon: BoardIcon,
    title: "Tablero con contexto",
    description:
      "Tareas, dependencias, bloqueos y confirmación de duplicados en un solo flujo.",
  },
  {
    icon: DailyIcon,
    title: "Dailies que se leen",
    description:
      "Registro diario y resúmenes consolidados por fecha, con fuentes verificables.",
  },
  {
    icon: DecisionsIcon,
    title: "Decisiones que quedan",
    description:
      "Cada decisión técnica con contexto, alternativas y justificación.",
  },
  {
    icon: AssistantIcon,
    title: "Reincorporación rápida",
    description:
      "Pregunta qué pasó y recibe un resumen del proyecto con enlaces al origen.",
  },
];

export function AuthShell({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-canvas-strong px-10 py-12 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full opacity-60 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, var(--accent-glow), transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div className="relative">
          <Link
            href="/login"
            className="inline-flex items-center gap-2.5 text-ink"
            aria-label="DevSync"
          >
            <LogoMark className="size-9 text-accent" />
            <span className="text-lg font-semibold tracking-tight">DevSync</span>
          </Link>
          <p className="mt-10 max-w-md text-balance text-3xl font-semibold leading-[1.15] tracking-tight text-ink">
            El contexto de tu equipo, donde ocurre el trabajo.
          </p>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">
            DevSync conecta proyectos, tareas y decisiones técnicas para que
            nadie tenga que reconstruir el estado del equipo desde cero.
          </p>

          <ul className="mt-10 grid max-w-md gap-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <li
                  key={feature.title}
                  className="flex items-start gap-3 rounded-xl border border-line bg-surface/70 px-3.5 py-3 backdrop-blur-sm"
                >
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink">
                      {feature.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-5 text-muted">
                      {feature.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative flex items-center gap-3 text-[11px] text-faint">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            Sesión protegida con cookie HttpOnly
          </span>
          <span aria-hidden="true">·</span>
          <span>Datos servidos desde tu API</span>
        </div>
      </aside>

      <main className="flex min-h-svh flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-ink lg:invisible"
            aria-label="DevSync"
          >
            <LogoMark className="size-8 text-accent" />
            <span className="text-base font-semibold tracking-tight">
              DevSync
            </span>
          </Link>
          <span className="text-[11px] uppercase tracking-[0.14em] text-faint">
            DevSync
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-sm">
            {children}
            {footer ? <div className="mt-6">{footer}</div> : null}
          </div>
        </div>
      </main>
    </div>
  );
}
