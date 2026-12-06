"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";

export function SubmitButton({
  children,
  pendingLabel,
  pending: pendingProp,
  ...props
}: ButtonProps & { pendingLabel?: string; pending?: boolean }) {
  const { pending: statusPending } = useFormStatus();
  // Buttons rendered outside the <form> (dialog footers) cannot read the form
  // status, so they receive the pending flag from the action state instead.
  const pending = pendingProp ?? statusPending;
  return (
    <Button type="submit" loading={pending} {...props}>
      {pending ? pendingLabel ?? "Guardando…" : children}
    </Button>
  );
}

export function SubmitGhost({
  children,
  pendingLabel,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending || props.disabled}
      {...props}
    >
      {pending ? pendingLabel ?? "Procesando…" : children}
    </button>
  );
}
