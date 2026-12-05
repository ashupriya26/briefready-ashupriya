import { cn } from "@/lib/utils";

const STATUS = {
  confirmed: "bg-confirmed-soft text-confirmed border-confirmed/25",
  unclear: "bg-unclear-soft text-unclear border-unclear/25",
  missing: "bg-missing-soft text-missing border-missing/25",
  high: "bg-missing-soft text-missing border-missing/25",
  medium: "bg-unclear-soft text-unclear border-unclear/25",
  low: "bg-muted text-muted-foreground border-border",
  tbc: "bg-unclear-soft text-unclear border-unclear/25",
  clarified: "bg-confirmed-soft text-confirmed border-confirmed/25",
} as const;

export function Chip({ kind, children, className }: { kind: keyof typeof STATUS; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide", STATUS[kind], className)}>
      {children}
    </span>
  );
}
