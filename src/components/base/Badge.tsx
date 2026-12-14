import type { ReactNode } from "react";

export type BadgeTone = "positive" | "warning" | "danger" | "neutral" | "info";

const toneClasses: Record<BadgeTone, string> = {
  positive: "bg-primary-100 text-primary-900",
  warning: "bg-accent-200 text-accent-950",
  danger: "bg-primary-600 text-background-50",
  neutral: "bg-background-200 text-foreground-700",
  info: "bg-secondary-100 text-secondary-900",
};

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  dot?: boolean;
}

export default function Badge({ tone = "neutral", children, dot = false }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none whitespace-nowrap ${toneClasses[tone]}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}