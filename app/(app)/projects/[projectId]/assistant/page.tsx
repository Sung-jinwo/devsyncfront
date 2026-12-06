import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getProject, getReboarding, getSourceIndex } from "@/lib/data";
import { shiftISODate, todayISO } from "@/lib/dates";
import { PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import {
  AssistantChat,
  ReboardingPanel,
} from "@/components/assistant/assistant-panels";
import { AssistantIcon, InfoIcon } from "@/components/icons";
import { requireUuid } from "@/lib/route-params";

export const metadata: Metadata = { title: "Asistente" };
export const instant = false;

export default async function AssistantPage({
  params,
}: PageProps<"/projects/[projectId]/assistant">) {
  const { projectId } = await params;
  requireUuid(projectId);
  const [user, project] = await Promise.all([requireUser(), getProject(projectId)]);
  if (!project) notFound();

  const today = await todayISO();
  const from = shiftISODate(today, -7);

  const [sourceIndex, reboarding] = await Promise.all([
    getSourceIndex(projectId),
    getReboarding(projectId, from, today).catch(() => null),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent" dot>
              Contexto verificado
            </Badge>
            <Badge tone="neutral">Solo lectura</Badge>
          </div>
        }
        title="Asistente y reboarding"
        description="Pregunta por el estado del proyecto o genera un resumen de un rango de fechas. Cada respuesta enlaza a las tareas, decisiones y dailies que la sustentan."
      />

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <AssistantChat
          projectId={projectId}
          projectName={project.name}
          sourceIndex={sourceIndex}
          userName={user.displayName}
        />

        <div className="space-y-4">
          <Panel>
            <PanelHeader
              title="Reincorporación"
              description="Resumen del contexto registrado en un rango."
              icon={<AssistantIcon className="size-4" />}
            />
            <PanelBody>
              <ReboardingPanel
                projectId={projectId}
                from={from}
                to={today}
                initialSummary={reboarding}
                sourceIndex={sourceIndex}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelBody className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <InfoIcon className="size-4 text-info" />
                Cómo funciona
              </div>
              <ul className="space-y-1.5 text-[11px] leading-5 text-muted">
                <li>
                  · El asistente es determinista: compone la respuesta con
                  contexto real del proyecto.
                </li>
                <li>
                  · No inventa datos ni ejecuta acciones; solo lee tareas,
                  decisiones y dailies.
                </li>
                <li>
                  · El reboarding filtra por actividad (creación o
                  actualización) dentro del rango.
                </li>
                <li>
                  · Usa las fuentes enlazadas para verificar cualquier
                  afirmación.
                </li>
              </ul>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
