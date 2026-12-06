"use client";

import { useActionState, useRef, useState } from "react";
import { createDecisionAction } from "@/actions/decisions";
import { initialFormState, type FormState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Alert } from "@/components/ui/feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import { PlusIcon } from "@/components/icons";

export function NewDecisionButton({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const [state, formAction, pending] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const result = await createDecisionAction(previous, formData);
      if (result.ok) {
        toast(result.message ?? "Decisión registrada.", "success");
        formRef.current?.reset();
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
        Nueva decisión
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Registrar decisión técnica"
        description="Un registro breve tipo ADR: contexto, alternativas, decisión y por qué."
        size="lg"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <SubmitButton
              form="decision-form"
              pendingLabel="Guardando…"
              pending={pending}
            >
              Guardar decisión
            </SubmitButton>
          </>
        }
      >
        <form ref={formRef} id="decision-form" action={formAction} className="space-y-4">
          <input type="hidden" name="projectId" value={projectId} />
          {state.message && !state.ok ? (
            <Alert tone="error" title="No pudimos guardar la decisión">
              {state.message}
            </Alert>
          ) : null}
          <FormField
            label="Título"
            htmlFor="decision-title"
            required
            error={state.fieldErrors?.title}
          >
            <Input
              id="decision-title"
              name="title"
              placeholder="Usar cola de reintentos en lugar de reintentos inline"
              maxLength={200}
              required
              autoFocus
              invalid={Boolean(state.fieldErrors?.title)}
            />
          </FormField>
          <FormField
            label="Contexto"
            htmlFor="decision-context"
            required
            error={state.fieldErrors?.context}
          >
            <Textarea
              id="decision-context"
              name="context"
              placeholder="Qué problema obligó a decidir y qué restricciones existían."
              rows={3}
              maxLength={10000}
              required
              invalid={Boolean(state.fieldErrors?.context)}
            />
          </FormField>
          <FormField
            label="Alternativas"
            htmlFor="decision-alternatives"
            required
            error={state.fieldErrors?.alternatives}
          >
            <Textarea
              id="decision-alternatives"
              name="alternatives"
              placeholder="Qué otras opciones se evaluaron y por qué no se eligieron."
              rows={3}
              maxLength={10000}
              required
              invalid={Boolean(state.fieldErrors?.alternatives)}
            />
          </FormField>
          <FormField
            label="Decisión"
            htmlFor="decision-decision"
            required
            error={state.fieldErrors?.decision}
          >
            <Textarea
              id="decision-decision"
              name="decision"
              placeholder="Qué se decidió hacer, en una frase clara."
              rows={2}
              maxLength={10000}
              required
              invalid={Boolean(state.fieldErrors?.decision)}
            />
          </FormField>
          <FormField
            label="Justificación"
            htmlFor="decision-justification"
            required
            error={state.fieldErrors?.justification}
          >
            <Textarea
              id="decision-justification"
              name="justification"
              placeholder="Por qué esta opción es la correcta ahora."
              rows={3}
              maxLength={10000}
              required
              invalid={Boolean(state.fieldErrors?.justification)}
            />
          </FormField>
        </form>
      </Modal>
    </>
  );
}
