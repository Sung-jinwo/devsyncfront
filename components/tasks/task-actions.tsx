"use client";

import { useActionState, useState } from "react";
import {
  blockTaskAction,
  changeTaskStatusAction,
  resolveBlockAction,
} from "@/actions/tasks";
import { initialFormState, type FormState } from "@/lib/action-state";
import type { TaskStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { FormField, Select, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Alert } from "@/components/ui/feedback";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import { LockIcon, UnlockIcon } from "@/components/icons";

export interface ActionMember {
  userId: string;
  label: string;
}

export function TaskActions({
  projectId,
  taskId,
  status,
  isLead,
  canEdit,
  members,
}: {
  projectId: string;
  taskId: string;
  status: TaskStatus;
  isLead: boolean;
  canEdit: boolean;
  members: ActionMember[];
}) {
  const { toast } = useToast();
  const [blockOpen, setBlockOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [statusState, statusAction, statusPending] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const result = await changeTaskStatusAction(previous, formData);
      if (result.ok) {
        toast(result.message ?? "Tarea actualizada.", "success");
      }
      return result;
    },
    initialFormState,
  );
  const [blockState, blockAction, blockPending] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const result = await blockTaskAction(previous, formData);
      if (result.ok) {
        toast(result.message ?? "Tarea bloqueada.", "success");
        setBlockOpen(false);
      }
      return result;
    },
    initialFormState,
  );
  const [resolveState, resolveAction, resolvePending] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const result = await resolveBlockAction(previous, formData);
      if (result.ok) {
        toast(result.message ?? "Bloqueo resuelto.", "success");
        setResolveOpen(false);
      }
      return result;
    },
    initialFormState,
  );

  if (status === "COMPLETED") {
    return (
      <p className="text-xs leading-5 text-muted">
        Esta tarea está completada. No admite más transiciones.
      </p>
    );
  }

  const transitions: Array<{
    status: TaskStatus;
    label: string;
    hint?: string;
    disabled?: boolean;
  }> = [];
  if (status === "PENDING") {
    transitions.push({ status: "IN_PROGRESS", label: "Empezar tarea" });
  } else if (status === "IN_PROGRESS") {
    transitions.push({ status: "IN_REVIEW", label: "Enviar a revisión" });
  } else if (status === "IN_REVIEW") {
    transitions.push({ status: "IN_PROGRESS", label: "Devolver a curso" });
    transitions.push({
      status: "COMPLETED",
      label: "Completar tarea",
      hint: isLead
        ? undefined
        : "Solo un líder puede completar la tarea.",
      disabled: !isLead,
    });
  }

  return (
    <div className="space-y-3">
      {!canEdit ? (
        <Alert tone="info" title="Solo lectura">
          Solo la persona responsable o un líder puede mover esta tarea.
        </Alert>
      ) : null}

      {statusState.message && !statusState.ok ? (
        <Alert tone="error" title="No pudimos cambiar el estado">
          {statusState.message}
        </Alert>
      ) : null}

      {transitions.length > 0 ? (
        <form action={statusAction} className="flex flex-wrap gap-2">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="taskId" value={taskId} />
          {transitions.map((transition) => (
            <Button
              key={transition.status + transition.label}
              type="submit"
              name="status"
              value={transition.status}
              variant={
                transition.status === "COMPLETED" ? "primary" : "secondary"
              }
              size="sm"
              disabled={
                !canEdit || transition.disabled || statusPending
              }
              title={transition.hint}
              loading={statusPending}
            >
              {transition.label}
            </Button>
          ))}
        </form>
      ) : null}

      {!canEdit ? null : status === "IN_PROGRESS" ? (
        <Button
          variant="danger"
          size="sm"
          onClick={() => setBlockOpen(true)}
        >
          <LockIcon className="size-3.5" />
          Bloquear tarea
        </Button>
      ) : null}

      {!canEdit ? null : status === "BLOCKED" ? (
        <Button
          variant="primary"
          size="sm"
          onClick={() => setResolveOpen(true)}
        >
          <UnlockIcon className="size-3.5" />
          Resolver bloqueo
        </Button>
      ) : null}

      {transitions.some((transition) => transition.disabled) ? (
        <p className="text-[11px] leading-5 text-faint">
          {transitions.find((transition) => transition.disabled)?.hint}
        </p>
      ) : null}

      <Modal
        open={blockOpen}
        onClose={() => setBlockOpen(false)}
        title="Bloquear tarea"
        description="El bloqueo pausa el trabajo y deja registro del motivo. Puedes indicar a quién necesitas para desbloquearlo."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setBlockOpen(false)}>
              Cancelar
            </Button>
            <SubmitButton
              form="block-task-form"
              variant="danger"
              pendingLabel="Bloqueando…"
              pending={blockPending}
            >
              Bloquear
            </SubmitButton>
          </>
        }
      >
        <form id="block-task-form" action={blockAction} className="space-y-4">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="taskId" value={taskId} />
          {blockState.message && !blockState.ok ? (
            <Alert tone="error" title="No pudimos bloquear la tarea">
              {blockState.message}
            </Alert>
          ) : null}
          <FormField
            label="Motivo del bloqueo"
            htmlFor="block-reason"
            required
            error={blockState.fieldErrors?.reason}
          >
            <Textarea
              id="block-reason"
              name="reason"
              placeholder="Qué falta, qué dependencia externa no responde o qué decisión se necesita."
              rows={4}
              maxLength={5000}
              required
              autoFocus
              invalid={Boolean(blockState.fieldErrors?.reason)}
            />
          </FormField>
          <FormField
            label="Apoyo"
            htmlFor="block-support"
            error={blockState.fieldErrors?.supportUserId}
            hint="Opcional. Debe ser miembro del proyecto."
          >
            <Select id="block-support" name="supportUserId" defaultValue="">
              <option value="">Sin apoyo concreto</option>
              {members.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.label}
                </option>
              ))}
            </Select>
          </FormField>
        </form>
      </Modal>

      <Modal
        open={resolveOpen}
        onClose={() => setResolveOpen(false)}
        title="Resolver bloqueo"
        description="Describe cómo se desbloqueó. La tarea volverá a “En curso”."
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setResolveOpen(false)}
            >
              Cancelar
            </Button>
            <SubmitButton
              form="resolve-task-form"
              pendingLabel="Resolviendo…"
              pending={resolvePending}
            >
              Resolver bloqueo
            </SubmitButton>
          </>
        }
      >
        <form id="resolve-task-form" action={resolveAction} className="space-y-4">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="taskId" value={taskId} />
          {resolveState.message && !resolveState.ok ? (
            <Alert tone="error" title="No pudimos resolver el bloqueo">
              {resolveState.message}
            </Alert>
          ) : null}
          <FormField
            label="Solución"
            htmlFor="resolve-solution"
            required
            error={resolveState.fieldErrors?.solution}
          >
            <Textarea
              id="resolve-solution"
              name="solution"
              placeholder="Qué se hizo para desbloquear y qué sigue ahora."
              rows={4}
              maxLength={5000}
              required
              autoFocus
              invalid={Boolean(resolveState.fieldErrors?.solution)}
            />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
