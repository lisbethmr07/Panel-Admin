export interface SectionTab {
  key: string;
  label: string;
  icon: string;
  count?: number;
}

interface SectionTabsProps {
  tabs: SectionTab[];
  active: string;
  onChange: (key: string) => void;
  label?: string;
}

export default function SectionTabs({ tabs, active, onChange, label = "Vistas" }: SectionTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="mb-4 inline-flex flex-wrap items-center gap-1 rounded-full border border-background-300 bg-background-100 p-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              isActive
                ? "bg-foreground-950 text-background-50"
                : "text-foreground-600 hover:text-foreground-900"
            }`}
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className={`${tab.icon} text-[14px] leading-none`} aria-hidden="true" />
            </span>
            {tab.label}
            {typeof tab.count === "number" && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                  isActive ? "bg-background-50/20 text-background-50" : "bg-background-300 text-foreground-700"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}