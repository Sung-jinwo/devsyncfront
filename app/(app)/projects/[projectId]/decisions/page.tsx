import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDecisions, getProject } from "@/lib/data";
import { getUserDirectory, labelForUserId } from "@/lib/users";
import { formatDateTime } from "@/lib/format";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/feedback";
import { NewDecisionButton } from "@/components/decisions/new-decision-button";
import {
  DecisionsIcon,
  InfoIcon,
} from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const metadata: Metadata = { title: "Decisiones" };
export const instant = false;

export default async function DecisionsPage({
  params,
}: PageProps<"/projects/[projectId]/decisions">) {
  const { projectId } = await params;
  requireUuid(projectId);
  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);
  if (!project) notFound();

  const [decisions, directory] = await Promise.all([
    getDecisions(projectId),
    getUserDirectory(user),
  ]);

  const sorted = [...decisions].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <Badge tone="neutral" dot>
            {sorted.length} {sorted.length === 1 ? "decisión" : "decisiones"}
          </Badge>
        }
        title="Decisiones técnicas"
        description="El porqué detrás de las decisiones. Cada registro guarda contexto, alternativas, decisión y justificación para que nadie tenga que reconstruirlo."
        actions={<NewDecisionButton projectId={projectId} />}
      />

      <Panel className="border-info/25 bg-info-soft/40">
        <div className="flex items-start gap-2.5 px-4 py-3 sm:px-5">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="text-[11px] leading-5 text-ink-soft">
            Las decisiones son inmutables desde la interfaz porque el backend no
            expone edición ni borrado. Si una decisión cambia, registra una nueva
            que la sustituya y explica el motivo.
          </p>
        </div>
      </Panel>

      {sorted.length === 0 ? (
        <Panel>
          <PanelBody>
            <EmptyState
              icon={<DecisionsIcon className="size-5" />}
              title="Sin decisiones registradas"
              description="Documenta la primera decisión técnica. El asistente usará estos registros como fuente de contexto."
              action={<NewDecisionButton projectId={projectId} />}
            />
          </PanelBody>
        </Panel>
      ) : (
        <div className="space-y-4">
          {sorted.map((decision, index) => {
            const author = labelForUserId(directory, decision.createdBy);
            return (
              <Panel
                key={decision.id}
                className="scroll-mt-20"
                as="article"
              >
                <div id={`decision-${decision.id}`} />
                <PanelHeader
                  title={
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-faint">
                        DEC-{String(sorted.length - index).padStart(3, "0")}
                      </span>
                      {decision.title}
                    </span>
                  }
                  description={formatDateTime(decision.createdAt)}
                  icon={<DecisionsIcon className="size-4" />}
                  action={
                    <span className="flex items-center gap-1.5">
                      <Avatar name={author} size="xs" />
                      <span className="text-[10px] text-muted">{author}</span>
                    </span>
                  }
                />
                <PanelBody className="space-y-4">
                  <div className="rounded-xl border border-accent/25 bg-accent-soft/50 px-3.5 py-3">
                    <p className="label-caps mb-1 text-accent">Decisión</p>
                    <p className="whitespace-pre-wrap text-sm leading-6 text-ink">
                      {decision.decision}
                    </p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-line bg-surface-2 px-3.5 py-3">
                      <p className="label-caps mb-1">Contexto</p>
                      <p className="whitespace-pre-wrap text-[11px] leading-5 text-ink-soft">
                        {decision.context}
                      </p>
                    </div>
                    <div className="rounded-lg border border-line bg-surface-2 px-3.5 py-3">
                      <p className="label-caps mb-1">Justificación</p>
                      <p className="whitespace-pre-wrap text-[11px] leading-5 text-ink-soft">
                        {decision.justification}
                      </p>
                    </div>
                  </div>
                  <details className="group rounded-lg border border-line bg-surface-2 px-3.5 py-2.5">
                    <summary className="cursor-pointer select-none text-[11px] font-medium text-muted transition-colors hover:text-ink">
                      Alternativas evaluadas
                      <span className="ml-2 text-faint group-open:hidden">
                        Mostrar
                      </span>
                      <span className="ml-2 hidden text-faint group-open:inline">
                        Ocultar
                      </span>
                    </summary>
                    <p className="mt-2 whitespace-pre-wrap border-t border-line pt-2 text-[11px] leading-5 text-ink-soft">
                      {decision.alternatives}
                    </p>
                  </details>
                </PanelBody>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
