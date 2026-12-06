"use server";

import { revalidatePath } from "next/cache";
import { backendPost } from "@/lib/api";
import { errorState, type FormState } from "@/lib/action-state";
import { textField } from "@/lib/form-data";
import type { Decision } from "@/lib/types";

export async function createDecisionAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const title = textField(formData, "title");
  const context = textField(formData, "context");
  const alternatives = textField(formData, "alternatives");
  const decision = textField(formData, "decision");
  const justification = textField(formData, "justification");

  const fieldErrors: Record<string, string> = {};
  if (!projectId) fieldErrors.projectId = "Proyecto no válido.";
  if (!title) fieldErrors.title = "El título es obligatorio.";
  else if (title.length > 200) {
    fieldErrors.title = "El título no puede superar 200 caracteres.";
  }
  const blocks: Array<[string, string, string]> = [
    ["context", "El contexto es obligatorio.", context],
    ["alternatives", "Describe las alternativas evaluadas.", alternatives],
    ["decision", "La decisión es obligatoria.", decision],
    ["justification", "La justificación es obligatoria.", justification],
  ];
  for (const [field, message, value] of blocks) {
    if (!value) fieldErrors[field] = message;
    else if (value.length > 10000) fieldErrors[field] = "Máximo 10000 caracteres.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
  }

  try {
    await backendPost<Decision>(
      `/api/v1/projects/${projectId}/decisions`,
      { title, context, alternatives, decision, justification },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/decisions`);
  revalidatePath(`/projects/${projectId}/assistant`);
  revalidatePath("/dashboard");
  return { ok: true, message: "Decisión registrada." };
}
