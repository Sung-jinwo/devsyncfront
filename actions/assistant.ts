"use server";

import { backendGet, backendPost } from "@/lib/api";
import { errorState } from "@/lib/action-state";
import { isISODate } from "@/lib/format";
import { textField } from "@/lib/form-data";
import type { AssistantAnswer, ReboardingSummary } from "@/lib/types";

export interface AssistantState {
  ok: boolean;
  message?: string;
  answer?: AssistantAnswer;
  question?: string;
}

export interface ReboardingState {
  ok: boolean;
  message?: string;
  summary?: ReboardingSummary;
}

export async function askAssistantAction(
  _previous: AssistantState,
  formData: FormData,
): Promise<AssistantState> {
  const projectId = textField(formData, "projectId");
  const question = textField(formData, "question");

  if (!projectId) {
    return { ok: false, message: "Proyecto no válido." };
  }
  if (!question) {
    return { ok: false, message: "Escribe una pregunta para el asistente." };
  }
  if (question.length > 2000) {
    return { ok: false, message: "La pregunta no puede superar 2000 caracteres." };
  }

  try {
    const answer = await backendPost<AssistantAnswer>(
      `/api/v1/projects/${projectId}/assistant/questions`,
      { question },
    );
    return { ok: true, answer, question };
  } catch (error) {
    return { ok: false, message: errorState(error).message };
  }
}

export async function reboardingAction(
  _previous: ReboardingState,
  formData: FormData,
): Promise<ReboardingState> {
  const projectId = textField(formData, "projectId");
  const from = textField(formData, "from");
  const to = textField(formData, "to");

  if (!projectId) return { ok: false, message: "Proyecto no válido." };
  if (!isISODate(from) || !isISODate(to)) {
    return { ok: false, message: "Selecciona un rango de fechas válido." };
  }
  if (to < from) {
    return {
      ok: false,
      message: "La fecha final no puede ser anterior a la inicial.",
    };
  }

  try {
    const summary = await backendGet<ReboardingSummary>(
      `/api/v1/projects/${projectId}/assistant/reboarding-summaries`,
      { from, to },
    );
    return { ok: true, summary };
  } catch (error) {
    return { ok: false, message: errorState(error).message };
  }
}
