"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { useToast } from "@/components/ui/toast";

export function CopyButton({
  value,
  label = "Copiar",
  copiedLabel = "Copiado",
  className,
  compact,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast("Copiado al portapapeles.", "success");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("No se pudo copiar automáticamente.", "error");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md text-[11px] font-medium text-muted transition-colors hover:text-ink",
        compact ? "p-1" : "border border-line bg-surface-2 px-2 py-1",
        className,
      )}
      title={copied ? copiedLabel : label}
      aria-label={copied ? copiedLabel : label}
    >
      {copied ? (
        <CheckIcon className="size-3.5 text-success" />
      ) : (
        <CopyIcon className="size-3.5" />
      )}
      {compact ? null : <span>{copied ? copiedLabel : label}</span>}
    </button>
  );
}
