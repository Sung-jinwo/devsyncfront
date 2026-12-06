"use client";

import { useActionState, useEffect, useRef } from "react";
import { createDailyAction } from "@/actions/dailies";
import { initialFormState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";

export function NewDailyForm({
  projectId,
  today,
}: {
  projectId: string;
  today: string;
}) {
  const [state, formAction] = useActionState(createDailyAction, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.ok) {
      toast(state.message ?? "Daily registrado.", "success");
      formRef.current?.reset();
    }
  }, [state, toast]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="projectId" value={projectId} />
      {state.message && !state.ok ? (
        <Alert tone="error" title="No pudimos registrar el daily">
          {state.message}
        </Alert>
      ) : null}

      <FormField
        label="Fecha"
        htmlFor="daily-date"
        required
        error={state.fieldErrors?.updateDate}
      >
        <Input
          id="daily-date"
          name="updateDate"
          type="date"
          defaultValue={today}
          required
          invalid={Boolean(state.fieldErrors?.updateDate)}
        />
      </FormField>

      <FormField
        label="Trabajo realizado"
        htmlFor="daily-completed"
        required
        error={state.fieldErrors?.completedWork}
      >
        <Textarea
          id="daily-completed"
          name="completedWork"
          placeholder="Qué avanzó o se terminó hoy."
          rows={3}
          maxLength={10000}
          required
          invalid={Boolean(state.fieldErrors?.completedWork)}
        />
      </FormField>

      <FormField
        label="Siguiente trabajo"
        htmlFor="daily-planned"
        required
        error={state.fieldErrors?.plannedWork}
      >
        <Textarea
          id="daily-planned"
          name="plannedWork"
          placeholder="Qué sigue en el próximo bloque de trabajo."
          rows={3}
          maxLength={10000}
          required
          invalid={Boolean(state.fieldErrors?.plannedWork)}
        />
      </FormField>

      <FormField
        label="Bloqueos"
        htmlFor="daily-blockers"
        error={state.fieldErrors?.blockers}
        hint="Opcional. Si hay un bloqueo, el resumen lo contará."
      >
        <Textarea
          id="daily-blockers"
          name="blockers"
          placeholder="Qué está impidiendo avanzar."
          rows={2}
          maxLength={10000}
          invalid={Boolean(state.fieldErrors?.blockers)}
        />
      </FormField>

      <FormField
        label="Apoyo necesario"
        htmlFor="daily-support"
        error={state.fieldErrors?.supportNeeded}
        hint="Opcional. Quién o qué ayuda necesitas."
      >
        <Textarea
          id="daily-support"
          name="supportNeeded"
          placeholder="Revisión, decisión, acceso, etc."
          rows={2}
          maxLength={10000}
          invalid={Boolean(state.fieldErrors?.supportNeeded)}
        />
      </FormField>

      <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
        <p className="text-[11px] leading-5 text-faint">
          Un daily por persona y fecha.
        </p>
        <SubmitButton pendingLabel="Registrando…">Registrar daily</SubmitButton>
      </div>
    </form>
  );
}

export function DailyDatePicker({ value }: { value: string }) {
  return (
    <form method="get" className="flex items-end gap-2">
      <label htmlFor="summary-date" className="sr-only">
        Fecha del resumen
      </label>
      <Input
        id="summary-date"
        name="date"
        type="date"
        defaultValue={value}
        className="h-9 w-auto"
      />
      <Button type="submit" variant="secondary" size="sm">
        Ver resumen
      </Button>
    </form>
  );
}
