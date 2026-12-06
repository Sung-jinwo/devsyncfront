"use client";

import { useActionState, useState } from "react";
import { removeMemberAction } from "@/actions/members";
import { initialFormState, type FormState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Alert } from "@/components/ui/feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import { TrashIcon } from "@/components/icons";

export function RemoveMemberButton({
  projectId,
  userId,
  memberLabel,
  isSelf,
}: {
  projectId: string;
  userId: string;
  memberLabel: string;
  isSelf: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  // Unique per row: the page renders one button per member and the browser
  // resolves `form="..."` to the first element with that id in the document.
  const formId = `remove-member-form-${userId}`;
  const [state, formAction, pending] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const result = await removeMemberAction(previous, formData);
      if (result.ok) {
        toast(result.message ?? "Miembro retirado.", "success");
        setOpen(false);
      }
      return result;
    },
    initialFormState,
  );

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label={`Retirar a ${memberLabel}`}
        title="Retirar del proyecto"
      >
        <TrashIcon className="size-3.5" />
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Retirar miembro"
        description={
          isSelf
            ? "Vas a salir de este proyecto. Perderás acceso a su tablero y contexto."
            : `Vas a retirar a ${memberLabel} del proyecto.`
        }
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <SubmitButton
              form={formId}
              variant="danger"
              pendingLabel="Retirando…"
              pending={pending}
            >
              Retirar
            </SubmitButton>
          </>
        }
      >
        <form id={formId} action={formAction} className="space-y-3">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="userId" value={userId} />
          {state.message && !state.ok ? (
            <Alert tone="error" title="No pudimos retirar al miembro">
              {state.message}
            </Alert>
          ) : null}
          <p className="text-xs leading-5 text-muted">
            El proyecto debe conservar al menos un líder. Si esta persona es la
            última líder, el backend rechazará la operación.
          </p>
        </form>
      </Modal>
    </>
  );
}
