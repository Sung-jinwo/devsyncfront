import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { ArrowRightIcon, InboxIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="flex min-h-svh items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-surface-3 text-muted">
          <InboxIcon className="size-5" />
        </span>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
          404
        </p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-ink">
          No encontramos esta página
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          El proyecto, la tarea o la ruta que buscas no existe, fue retirada o no
          tienes acceso a ella.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/dashboard" className={buttonStyles("primary", "md")}>
            Ir al panel
            <ArrowRightIcon className="size-3.5" />
          </Link>
          <Link href="/projects" className={buttonStyles("secondary", "md")}>
            Ver proyectos
          </Link>
        </div>
      </div>
    </div>
  );
}
