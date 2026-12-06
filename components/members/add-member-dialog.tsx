"use client";

import { useActionState, useState } from "react";
import { addMemberAction } from "@/actions/members";
import { initialFormState, type FormState } from "@/lib/action-state";
import { ROLE_LABEL } from "@/lib/format";
import type { Role } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Alert } from "@/components/ui/feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import { PlusIcon } from "@/components/icons";

export interface MemberCandidate {
  id: string;
  displayName: string;
  email: string;
  role: Role;
}

export function AddMemberDialog({
  projectId,
  candidates,
  isAdmin,
}: {
  projectId: string;
  candidates: MemberCandidate[];
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [state, formAction, pending] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const result = await addMemberAction(previous, formData);
      if (result.ok) {
        toast(result.message ?? "Miembro añadido.", "success");
        setOpen(false);
      }
      return result;
    },
    initialFormState,
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon className="size-4" />
        Añadir miembro
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Añadir miembro"
        description="La persona debe tener una cuenta en DevSync. El backend valida que el usuario exista."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <SubmitButton
              form="add-member-form"
              pendingLabel="Añadiendo…"
              pending={pending}
            >
              Añadir al proyecto
            </SubmitButton>
          </>
        }
      >
        <form
          id="add-member-form"
          action={formAction}
          className="space-y-4"
          key={open ? "open" : "closed"}
        >
          <input type="hidden" name="projectId" value={projectId} />
          {state.message && !state.ok ? (
            <Alert tone="error" title="No pudimos añadir al miembro">
              {state.message}
            </Alert>
          ) : null}

          {isAdmin ? (
            <FormField
              label="Usuario"
              htmlFor="member-user"
              required
              error={state.fieldErrors?.userId}
              hint="Solo los administradores pueden resolver nombres y correos."
            >
              <Select
                id="member-user"
                name="userId"
                defaultValue=""
                required
                invalid={Boolean(state.fieldErrors?.userId)}
              >
                <option value="" disabled>
                  Selecciona una persona
                </option>
                {candidates.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.displayName} · {candidate.email} ·{" "}
                    {ROLE_LABEL[candidate.role]}
                  </option>
                ))}
              </Select>
            </FormField>
          ) : (
            <FormField
              label="UUID del usuario"
              htmlFor="member-user"
              required
              error={state.fieldErrors?.userId}
              hint="Pide a la persona su ID desde Miembros → Copiar mi ID. El backend no permite a un líder resolver nombres de otros usuarios."
            >
              <Input
                id="member-user"
                name="userId"
                placeholder="3f1b8c1e-2f4c-4a4f-8a24-2f1b8c1e2f4c"
                required
                autoComplete="off"
                spellCheck={false}
                className="font-mono text-xs"
                invalid={Boolean(state.fieldErrors?.userId)}
              />
            </FormField>
          )}

          <FormField
            label="Rol en el proyecto"
            htmlFor="member-role-select"
            required
            error={state.fieldErrors?.membershipRole}
          >
            <Select
              id="member-role-select"
              name="membershipRole"
              defaultValue="MEMBER"
              required
            >
              <option value="MEMBER">Miembro</option>
              <option value="LEAD">Líder</option>
            </Select>
          </FormField>
        </form>
      </Modal>
    </>
  );
}
