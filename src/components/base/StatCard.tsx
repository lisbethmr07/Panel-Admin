interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: string;
  tone?: "default" | "primary" | "accent" | "secondary";
}

const toneStyles: Record<NonNullable<StatCardProps["tone"]>, { wrap: string; icon: string }> = {
  default: { wrap: "bg-background-50 border-background-200", icon: "bg-background-200 text-foreground-700" },
  primary: { wrap: "bg-primary-50 border-primary-200", icon: "bg-primary-100 text-primary-700" },
  accent: { wrap: "bg-accent-50 border-accent-200", icon: "bg-accent-100 text-accent-800" },
  secondary: { wrap: "bg-secondary-50 border-secondary-200", icon: "bg-secondary-100 text-secondary-800" },
};

export default function StatCard({ label, value, hint, icon, tone = "default" }: StatCardProps) {
  const styles = toneStyles[tone];
  return (
    <div className={`rounded-lg border p-4 ${styles.wrap}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-foreground-500">{label}</p>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${styles.icon}`}>
          <i className={`${icon} text-base`} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-heading text-[26px] font-semibold leading-none text-foreground-950">{value}</p>
      {hint && <p className="mt-2 text-[11px] leading-relaxed text-foreground-500">{hint}</p>}
    </div>
  );
}

export function EmptyState({
  icon = "ri-inbox-line",
  title,
  description,
}: {
  icon?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-background-300 bg-background-100/60 px-6 py-12 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-background-200 text-foreground-500">
        <i className={`${icon} text-xl`} aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-foreground-800">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-foreground-500">{description}</p>}
    </div>
  );
}