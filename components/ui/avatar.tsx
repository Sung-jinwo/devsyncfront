import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

const PALETTE = [
  "bg-[#dbeafe] text-[#1e40af] dark:bg-[#16283f] dark:text-[#93c5fd]",
  "bg-[#dcfce7] text-[#166534] dark:bg-[#122c1d] dark:text-[#86efac]",
  "bg-[#fef3c7] text-[#92400e] dark:bg-[#2f2411] dark:text-[#fcd34d]",
  "bg-[#fae8ff] text-[#86198f] dark:bg-[#2d142f] dark:text-[#f0abfc]",
  "bg-[#e0e7ff] text-[#3730a3] dark:bg-[#1d2144] dark:text-[#a5b4fc]",
  "bg-[#ffe4e6] text-[#9f1239] dark:bg-[#33161c] dark:text-[#fda4af]",
];

const SIZES = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-[11px]",
  md: "size-10 text-xs",
  lg: "size-12 text-sm",
};

export function Avatar({
  name,
  size = "sm",
  className,
  ring,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
  ring?: boolean;
}) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 997;
  }
  const palette = PALETTE[hash % PALETTE.length];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold uppercase tracking-wide",
        SIZES[size],
        palette,
        ring && "ring-2 ring-surface",
        className,
      )}
      title={name}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
