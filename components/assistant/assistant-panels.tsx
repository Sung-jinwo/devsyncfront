"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  askAssistantAction,
  reboardingAction,
  type AssistantState,
  type ReboardingState,
} from "@/actions/assistant";
import type {
  AssistantAnswer,
  ReboardingSummary,
  SourceIndex,
} from "@/lib/types";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Input, Textarea } from "@/components/ui/field";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import {
  AssistantIcon,
  BoardIcon,
  DailyIcon,
  DecisionsIcon,
} from "@/components/icons";

const SUGGESTIONS = [
  "¿Qué está bloqueado y por qué?",
  "¿Qué se decidió sobre la arquitectura?",
  "Resume el avance reciente del proyecto",
  "¿Qué tareas están en revisión?",
];

function SourceList({
  sources,
  sourceIndex,
}: {
  sources: Array<{ type: string; id: string }>;
  sourceIndex: SourceIndex;
}) {
  if (sources.length === 0) {
    return (
      <p className="mt-2 text-[11px] text-faint">
        Esta respuesta no tiene fuentes asociadas.
      </p>
    );
  }
  return (
    <div className="mt-3">
      <p className="label-caps mb-1.5">Fuentes</p>
      <ul className="flex flex-wrap gap-1.5">
        {sources.map((source, index) => {
          const target = sourceIndex[source.id];
          const Icon =
            source.type === "TASK"
              ? BoardIcon
              : source.type === "TECHNICAL_DECISION"
                ? DecisionsIcon
                : DailyIcon;
          if (!target) {
            return (
              <li key={`${source.type}-${source.id}-${index}`}>
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] text-faint">
                  <Icon className="size-2.5" />
                  Fuente no disponible
                </span>
              </li>
            );
          }
          return (
            <li key={`${source.type}-${source.id}-${index}`}>
              <Link
                href={target.href}
                className="inline-flex max-w-full items-center gap-1 rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] text-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <Icon className="size-2.5 shrink-0" />
                <span className="truncate">{target.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface ChatMessage {
  id: number;
  question: string;
  answer: AssistantAnswer;
}

export function AssistantChat({
  projectId,
  projectName,
  sourceIndex,
  userName,
}: {
  projectId: string;
  projectName: string;
  sourceIndex: SourceIndex;
  userName: string;
}) {
  const [state, formAction, pending] = useActionState(askAssistantAction, {
    ok: false,
  } as AssistantState);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const counter = useRef(0);

  useEffect(() => {
    if (state.ok && state.answer && state.question) {
      counter.current += 1;
      const id = counter.current;
      setMessages((current) => [
        ...current,
        { id, question: state.question!, answer: state.answer! },
      ]);
      setQuestion("");
    }
  }, [state]);

  return (
    <div className="surface-card flex min-h-[520px] flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <AssistantIcon className="size-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-ink">Asistente contextual</p>
            <p className="text-[10px] text-faint">{projectName}</p>
          </div>
        </div>
        <Badge tone="neutral" dot>
          Solo lectura
        </Badge>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-8 text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <AssistantIcon className="size-5" />
            </span>
            <p className="text-sm font-medium text-ink">
              Pregunta sobre el contexto del proyecto
            </p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-muted">
              El asistente responde con tareas, decisiones y dailies reales. No
              modifica datos ni concede permisos.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuestion(suggestion)}
                  className="rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10px] text-muted transition-colors hover:border-line-strong hover:text-ink"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className="space-y-3">
              <div className="flex items-start justify-end gap-2">
                <div className="max-w-[85%] rounded-xl rounded-tr-sm border border-line bg-surface-3 px-3 py-2">
                  <p className="whitespace-pre-wrap text-xs leading-5 text-ink">
                    {message.question}
                  </p>
                </div>
                <Avatar name={userName} size="xs" />
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                  <AssistantIcon className="size-3" />
                </span>
                <div className="min-w-0 max-w-[88%] rounded-xl rounded-tl-sm border border-line bg-surface-2 px-3.5 py-3">
                  <p className="whitespace-pre-wrap text-xs leading-6 text-ink-soft">
                    {message.answer.answer}
                  </p>
                  <SourceList
                    sources={message.answer.sources}
                    sourceIndex={sourceIndex}
                  />
                </div>
              </div>
            </div>
          ))
        )}
        {pending ? (
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <span className="flex size-6 items-center justify-center rounded-full bg-accent text-accent-ink">
              <AssistantIcon className="size-3" />
            </span>
            Buscando en el contexto del proyecto…
          </div>
        ) : null}
      </div>

      <div className="border-t border-line bg-surface-2/60 px-3 py-3">
        {state.message && !state.ok ? (
          <Alert tone="error" title="No pudimos responder" className="mb-2">
            {state.message}
          </Alert>
        ) : null}
        <form action={formAction} className="flex items-end gap-2">
          <input type="hidden" name="projectId" value={projectId} />
          <Textarea
            name="question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="¿Qué pasó con…? ¿Qué decidimos sobre…?"
            rows={1}
            maxLength={2000}
            className="min-h-10 flex-1 resize-none py-2.5"
            aria-label="Pregunta para el asistente"
            required
          />
          <Button type="submit" loading={pending} disabled={!question.trim()}>
            Preguntar
          </Button>
        </form>
        <p className="mt-1.5 text-[10px] text-faint">
          Respuestas basadas en el contexto guardado. Verifica siempre las
          fuentes enlazadas.
        </p>
      </div>
    </div>
  );
}

export function ReboardingPanel({
  projectId,
  from,
  to,
  initialSummary,
  sourceIndex,
}: {
  projectId: string;
  from: string;
  to: string;
  initialSummary: ReboardingSummary | null;
  sourceIndex: SourceIndex;
}) {
  const [state, formAction, pending] = useActionState(reboardingAction, {
    ok: false,
  } as ReboardingState);
  const summary = state.summary ?? initialSummary;

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="projectId" value={projectId} />
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted">
              Desde
            </span>
            <Input type="date" name="from" defaultValue={from} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] uppercase tracking-wider text-muted">
              Hasta
            </span>
            <Input type="date" name="to" defaultValue={to} required />
          </label>
        </div>
        <SubmitButton
          type="submit"
          variant="secondary"
          className="w-full"
          pendingLabel="Generando…"
          pending={pending}
        >
          Generar reboarding
        </SubmitButton>
      </form>

      {state.message && !state.ok ? (
        <Alert tone="error" title="No pudimos generar el resumen">
          {state.message}
        </Alert>
      ) : null}

      {summary ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="accent" dot>
              {formatDate(summary.from)} → {formatDate(summary.to)}
            </Badge>
            <span className="text-[10px] text-faint">
              {summary.sources.length} fuentes
            </span>
          </div>
          <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-3">
            <p className="whitespace-pre-wrap text-xs leading-6 text-ink-soft">
              {summary.summary}
            </p>
          </div>
          <SourceList sources={summary.sources} sourceIndex={sourceIndex} />
        </div>
      ) : (
        <EmptyState
          icon={<AssistantIcon className="size-5" />}
          title="Sin resumen todavía"
          description="Elige un rango de fechas y genera un resumen del contexto registrado."
        />
      )}

      <div className="rounded-xl border border-line bg-surface-2 px-3 py-2.5">
        <p className="text-[11px] leading-5 text-muted">
          El reboarding usa decisiones, tareas actualizadas y dailies dentro del
          rango. Si no hay actividad, lo indicará explícitamente.
        </p>
      </div>
    </div>
  );
}
