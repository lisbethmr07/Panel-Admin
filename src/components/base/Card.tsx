import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}

export default function Card({ children, className = "", padded = true }: CardProps) {
  return (
    <section
      className={`rounded-lg border border-background-200 bg-background-50 ${
        padded ? "p-4 md:p-5" : ""
      } ${className}`}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground-950">
          <span className="h-3 w-[3px] shrink-0 rounded-full bg-accent-500" aria-hidden="true" />
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-xs text-foreground-500">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}