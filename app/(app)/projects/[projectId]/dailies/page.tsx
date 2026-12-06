import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDailySummary, getDailies, getProject } from "@/lib/data";
import { getUserDirectory, labelForUserId } from "@/lib/users";
import { todayISO, shiftISODate } from "@/lib/dates";
import { formatDate, isISODate, pluralize } from "@/lib/format";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Alert, EmptyState } from "@/components/ui/feedback";
import {
  DailyDatePicker,
  NewDailyForm,
} from "@/components/dailies/daily-forms";
import {
  ArrowRightIcon,
  AssistantIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DailyIcon,
} from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const metadata: Metadata = { title: "Dailies" };
export const instant = false;

export default async function DailiesPage({
  params,
  searchParams,
}: PageProps<"/projects/[projectId]/dailies">) {
  const { projectId } = await params;
  requireUuid(projectId);
  const query = await searchParams;
  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);
  if (!project) notFound();

  const today = await todayISO();
  const rawDate = typeof query.date === "string" ? query.date : undefined;
  const selectedDate = isISODate(rawDate) ? rawDate : today;

  const [dailies, summary, directory] = await Promise.all([
    getDailies(projectId),
    getDailySummary(projectId, selectedDate).catch(() => null),
    getUserDirectory(user),
  ]);

  const sorted = [...dailies].sort((left, right) => {
    const byDate = right.updateDate.localeCompare(left.updateDate);
    return byDate !== 0 ? byDate : right.createdAt.localeCompare(left.createdAt);
  });

  const dayDailies = sorted.filter((daily) => daily.updateDate === selectedDate);
  const todayDailies = sorted.filter((daily) => daily.updateDate === today);
  const previous = shiftISODate(selectedDate, -1);
  const next = shiftISODate(selectedDate, 1);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral" dot>
              {pluralize(sorted.length, "daily", "dailies")}
            </Badge>
            {todayDailies.length > 0 ? (
              <Badge tone="success">
                {todayDailies.length} hoy
              </Badge>
            ) : (
              <Badge tone="warning">Sin daily hoy</Badge>
            )}
          </div>
        }
        title="Dailies"
        description="El pulso diario del equipo: qué avanzó, qué sigue y qué está bloqueando. Los resúmenes citan las entradas originales."
      />

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4">
          <Panel>
            <PanelHeader
              title={`Resumen del ${formatDate(selectedDate)}`}
              description="Consolidado generado a partir de los dailies de la fecha."
              icon={<AssistantIcon className="size-4" />}
              action={<DailyDatePicker value={selectedDate} />}
            />
            <PanelBody className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-lg border border-line bg-surface-2 px-3 py-2">
                  <p className="font-mono text-lg font-semibold leading-none text-ink">
                    {summary?.updateCount ?? dayDailies.length}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                    actualizaciones
                  </p>
                </div>
                <div className="rounded-lg border border-line bg-surface-2 px-3 py-2">
                  <p
                    className={
                      (summary?.blockerCount ?? 0) > 0
                        ? "font-mono text-lg font-semibold leading-none text-danger"
                        : "font-mono text-lg font-semibold leading-none text-ink"
                    }
                  >
                    {summary?.blockerCount ?? 0}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                    bloqueos
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-line px-2 py-1">
                  <Link
                    href={`?date=${previous}`}
                    className="rounded-md p-1 text-muted hover:bg-surface-3 hover:text-ink"
                    aria-label="Día anterior"
                  >
                    <ChevronLeftIcon className="size-3.5" />
                  </Link>
                  <span className="px-1 font-mono text-[10px] text-muted">
                    {selectedDate === today ? "hoy" : formatDate(selectedDate)}
                  </span>
                  <Link
                    href={`?date=${next}`}
                    className="rounded-md p-1 text-muted hover:bg-surface-3 hover:text-ink"
                    aria-label="Día siguiente"
                  >
                    <ChevronRightIcon className="size-3.5" />
                  </Link>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-3">
                <p className="whitespace-pre-wrap text-xs leading-6 text-ink-soft">
                  {summary?.summary ??
                    "No hay resumen disponible para esta fecha."}
                </p>
              </div>

              {summary && summary.sources.length > 0 ? (
                <div>
                  <p className="label-caps mb-1.5">Fuentes del resumen</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {summary.sources.map((source, index) => {
                      const daily = sorted.find((item) => item.id === source.id);
                      return (
                        <li key={`${source.type}-${source.id}-${index}`}>
                          <Link
                            href={
                              source.type === "DAILY_UPDATE"
                                ? `#daily-${source.id}`
                                : "#"
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] text-muted transition-colors hover:border-line-strong hover:text-ink"
                          >
                            <ArrowRightIcon className="size-2.5" />
                            {daily
                              ? `${formatDate(daily.updateDate)} · ${labelForUserId(directory, daily.userId)}`
                              : source.type}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              {selectedDate === today && dayDailies.length === 0 ? (
                <Alert tone="info" title="Aún no hay dailies hoy">
                  Registra el primero desde el formulario. Un daily por persona y
                  fecha.
                </Alert>
              ) : null}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              title="Historial"
              description="Todas las actualizaciones registradas en el proyecto."
              icon={<DailyIcon className="size-4" />}
              action={<Badge tone="neutral">{sorted.length}</Badge>}
            />
            {sorted.length === 0 ? (
              <PanelBody>
                <EmptyState
                  icon={<DailyIcon className="size-5" />}
                  title="Todavía no hay dailies"
                  description="Cuando el equipo registre su primer daily, el historial y los resúmenes aparecerán aquí."
                />
              </PanelBody>
            ) : (
              <ul className="divide-y divide-line">
                {sorted.map((daily) => {
                  const author = labelForUserId(directory, daily.userId);
                  const isToday = daily.updateDate === today;
                  return (
                    <li
                      key={daily.id}
                      id={`daily-${daily.id}`}
                      className="scroll-mt-20 px-4 py-4 sm:px-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar name={author} size="sm" />
                          <div>
                            <p className="text-xs font-semibold text-ink">
                              {author}
                            </p>
                            <p className="text-[10px] text-faint">
                              {formatDate(daily.updateDate)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isToday ? <Badge tone="success">Hoy</Badge> : null}
                          {daily.blockers ? (
                            <Badge tone="danger" dot>
                              Con bloqueo
                            </Badge>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-lg border border-line bg-surface-2 px-3 py-2">
                          <p className="label-caps mb-1">Realizado</p>
                          <p className="whitespace-pre-wrap text-[11px] leading-5 text-ink-soft">
                            {daily.completedWork}
                          </p>
                        </div>
                        <div className="rounded-lg border border-line bg-surface-2 px-3 py-2">
                          <p className="label-caps mb-1">Siguiente</p>
                          <p className="whitespace-pre-wrap text-[11px] leading-5 text-ink-soft">
                            {daily.plannedWork}
                          </p>
                        </div>
                      </div>

                      {daily.blockers || daily.supportNeeded ? (
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          {daily.blockers ? (
                            <div className="rounded-lg border border-danger/25 bg-danger-soft/60 px-3 py-2">
                              <p className="label-caps mb-1 text-danger">
                                Bloqueos
                              </p>
                              <p className="whitespace-pre-wrap text-[11px] leading-5 text-ink-soft">
                                {daily.blockers}
                              </p>
                            </div>
                          ) : null}
                          {daily.supportNeeded ? (
                            <div className="rounded-lg border border-warning/25 bg-warning-soft/60 px-3 py-2">
                              <p className="label-caps mb-1 text-warning">
                                Apoyo
                              </p>
                              <p className="whitespace-pre-wrap text-[11px] leading-5 text-ink-soft">
                                {daily.supportNeeded}
                              </p>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel>
            <PanelHeader
              title="Registrar daily"
              description="Tu actualización para hoy o la fecha que elijas."
              icon={<CalendarIcon className="size-4" />}
            />
            <PanelBody>
              <NewDailyForm projectId={projectId} today={today} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelBody className="space-y-2">
              <p className="text-xs font-semibold text-ink">Cómo se usa</p>
              <ul className="space-y-1.5 text-[11px] leading-5 text-muted">
                <li>· Solo puede existir un daily tuyo por proyecto y fecha.</li>
                <li>· Los bloqueos del daily cuentan en el resumen del día.</li>
                <li>· El asistente usa los dailies como fuente contextual.</li>
                <li>· El resumen es determinista: concatena las entradas reales.</li>
              </ul>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
