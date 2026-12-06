"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { createProjectAction } from "@/actions/projects";
import { initialFormState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Alert } from "@/components/ui/feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { PlusIcon } from "@/components/icons";

export function NewProjectButton({ autoOpen = false }: { autoOpen?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(autoOpen);
  const [state, formAction, pending] = useActionState(
    createProjectAction,
    initialFormState,
  );

  function close() {
    setOpen(false);
    if (autoOpen) router.replace("/projects", { scroll: false });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon className="size-4" />
        Nuevo proyecto
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Crear proyecto"
        description="Un proyecto agrupa tareas, dailies, decisiones y miembros. Se te asignará como líder."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={close}>
              Cancelar
            </Button>
            <SubmitButton
              form="create-project-form"
              pendingLabel="Creando…"
              pending={pending}
            >
              Crear proyecto
            </SubmitButton>
          </>
        }
      >
        <form id="create-project-form" action={formAction} className="space-y-4">
          {state.message && !state.ok ? (
            <Alert tone="error" title="No pudimos crear el proyecto">
              {state.message}
            </Alert>
          ) : null}
          <FormField
            label="Nombre"
            htmlFor="project-name"
            required
            error={state.fieldErrors?.name}
          >
            <Input
              id="project-name"
              name="name"
              placeholder="Plataforma de pagos"
              maxLength={160}
              required
              autoFocus
              invalid={Boolean(state.fieldErrors?.name)}
            />
          </FormField>
          <FormField
            label="Descripción"
            htmlFor="project-description"
            hint="Opcional. Resume el objetivo del proyecto en una o dos frases."
            error={state.fieldErrors?.description}
          >
            <Textarea
              id="project-description"
              name="description"
              placeholder="Qué construye el equipo y para quién."
              maxLength={4000}
              rows={4}
              invalid={Boolean(state.fieldErrors?.description)}
            />
          </FormField>
        </form>
      </Modal>
    </>
  );
}
