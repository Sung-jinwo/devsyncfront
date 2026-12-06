"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { backendPost } from "@/lib/api";
import { errorState, type FormState } from "@/lib/action-state";
import { textField } from "@/lib/form-data";
import type { Project } from "@/lib/types";

export async function createProjectAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = textField(formData, "name");
  const description = textField(formData, "description");

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.name = "El nombre del proyecto es obligatorio.";
  else if (name.length > 160) {
    fieldErrors.name = "El nombre no puede superar 160 caracteres.";
  }
  if (description.length > 4000) {
    fieldErrors.description = "La descripción no puede superar 4000 caracteres.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors,
    };
  }

  let project: Project;
  try {
    project = await backendPost<Project>("/api/v1/projects", {
      name,
      description: description || null,
    });
  } catch (error) {
    return errorState(error);
  }

  revalidatePath("/", "layout");
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect(`/projects/${project.id}`);
}
