"use server";

import { revalidatePath } from "next/cache";
import { backendPost } from "@/lib/api";
import { errorState, type FormState } from "@/lib/action-state";
import { isISODate } from "@/lib/format";
import { textField } from "@/lib/form-data";
import type { DailyUpdate } from "@/lib/types";

export async function createDailyAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const updateDate = textField(formData, "updateDate");
  const completedWork = textField(formData, "completedWork");
  const plannedWork = textField(formData, "plannedWork");
  const blockers = textField(formData, "blockers");
  const supportNeeded = textField(formData, "supportNeeded");

  const fieldErrors: Record<string, string> = {};
  if (!projectId) fieldErrors.projectId = "Proyecto no válido.";
  if (!isISODate(updateDate)) fieldErrors.updateDate = "La fecha no es válida.";
  if (!completedWork) {
    fieldErrors.completedWork = "Cuenta qué se completó.";
  } else if (completedWork.length > 10000) {
    fieldErrors.completedWork = "Máximo 10000 caracteres.";
  }
  if (!plannedWork) {
    fieldErrors.plannedWork = "Indica qué viene después.";
  } else if (plannedWork.length > 10000) {
    fieldErrors.plannedWork = "Máximo 10000 caracteres.";
  }
  if (blockers.length > 10000) fieldErrors.blockers = "Máximo 10000 caracteres.";
  if (supportNeeded.length > 10000) {
    fieldErrors.supportNeeded = "Máximo 10000 caracteres.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
  }

  try {
    await backendPost<DailyUpdate>(
      `/api/v1/projects/${projectId}/daily-updates`,
      {
        updateDate,
        completedWork,
        plannedWork,
        blockers: blockers || null,
        supportNeeded: supportNeeded || null,
      },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/dailies`);
  revalidatePath("/dashboard");
  return { ok: true, message: "Daily registrado." };
}
