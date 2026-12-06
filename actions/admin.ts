"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { backendPatch } from "@/lib/api";
import { errorState, type FormState } from "@/lib/action-state";
import { getCurrentUser } from "@/lib/auth";
import { textField } from "@/lib/form-data";
import { SESSION_COOKIE } from "@/lib/session";
import { ROLES, type Role, type UserSummary } from "@/lib/types";

export async function changeRoleAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = textField(formData, "userId");
  const role = textField(formData, "role");

  if (!userId) return { ok: false, message: "Usuario no válido." };
  if (!ROLES.includes(role as Role)) {
    return { ok: false, message: "Selecciona un rol válido." };
  }

  let updated: UserSummary;
  try {
    updated = await backendPatch<UserSummary>(
      `/api/v1/users/${userId}/role`,
      { role },
    );
  } catch (error) {
    return errorState(error);
  }

  const current = await getCurrentUser();
  if (current.id === updated.id && current.role !== updated.role) {
    const store = await cookies();
    store.delete(SESSION_COOKIE);
    redirect("/login?roleChanged=1");
  }

  revalidatePath("/admin/users");
  return {
    ok: true,
    message: `Rol actualizado a ${updated.role}.`,
  };
}
