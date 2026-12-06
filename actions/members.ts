"use server";

import { revalidatePath } from "next/cache";
import { backendDelete, backendPost } from "@/lib/api";
import { errorState, type FormState } from "@/lib/action-state";
import { isUUID } from "@/lib/format";
import { textField } from "@/lib/form-data";
import type { MembershipRole, ProjectMember } from "@/lib/types";

const MEMBERSHIP_ROLES: MembershipRole[] = ["LEAD", "MEMBER"];

export async function addMemberAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const userId = textField(formData, "userId");
  const membershipRole = textField(formData, "membershipRole");

  const fieldErrors: Record<string, string> = {};
  if (!projectId) fieldErrors.projectId = "Proyecto no válido.";
  if (!userId) fieldErrors.userId = "El usuario es obligatorio.";
  else if (!isUUID(userId)) {
    fieldErrors.userId =
      "Escribe un UUID válido, por ejemplo 3f1b8c1e-2f4c-4a4f-8a24-2f1b8c1e2f4c.";
  }
  if (!MEMBERSHIP_ROLES.includes(membershipRole as MembershipRole)) {
    fieldErrors.membershipRole = "Selecciona un rol válido.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
  }

  try {
    await backendPost<ProjectMember>(
      `/api/v1/projects/${projectId}/members`,
      {
        userId,
        membershipRole,
      },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/members`);
  return {
    ok: true,
    message: "Miembro añadido al proyecto.",
  };
}

export async function removeMemberAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = textField(formData, "projectId");
  const userId = textField(formData, "userId");

  if (!projectId || !userId) {
    return { ok: false, message: "No pudimos identificar al miembro." };
  }

  try {
    await backendDelete(`/api/v1/projects/${projectId}/members/${userId}`);
  } catch (error) {
    return errorState(error);
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/members`);
  return {
    ok: true,
    message: "Miembro retirado del proyecto.",
  };
}
