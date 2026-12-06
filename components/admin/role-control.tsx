"use client";

import { useActionState, useEffect } from "react";
import { changeRoleAction } from "@/actions/admin";
import { initialFormState } from "@/lib/action-state";
import { ROLES, type Role } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/format";
import { Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";

export function RoleControl({
  userId,
  role,
  isSelf,
}: {
  userId: string;
  role: Role;
  isSelf: boolean;
}) {
  const [state, formAction] = useActionState(changeRoleAction, initialFormState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.ok) {
      toast(state.message ?? "Rol actualizado.", "success");
    }
  }, [state, toast]);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1.5">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex items-center gap-1.5">
        <Select
          name="role"
          defaultValue={role}
          className="h-8 w-36 text-xs"
          aria-label={`Rol de ${userId}`}
        >
          {ROLES.map((value) => (
            <option key={value} value={value}>
              {ROLE_LABEL[value]}
            </option>
          ))}
        </Select>
        <SubmitButton size="sm" variant="secondary" pendingLabel="…">
          Guardar
        </SubmitButton>
      </div>
      {isSelf ? (
        <span className="text-[10px] text-warning">
          Si cambias tu propio rol, se cerrará la sesión.
        </span>
      ) : null}
      {state.message && !state.ok ? (
        <Alert tone="error" className="max-w-xs py-1.5 text-[10px]">
          {state.message}
        </Alert>
      ) : null}
    </form>
  );
}
