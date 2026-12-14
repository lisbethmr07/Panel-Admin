import { useLocation } from "react-router-dom";
import { BrandMark } from "@/components/feature/BrandLogo";
import { NAV_ITEMS } from "@/lib/nexora/nav";
import { useNexora } from "@/lib/nexora/store";
import type { SessionUser } from "@/lib/nexora/types";

interface AdminTopbarProps {
  user: SessionUser;
  onOpenMenu: () => void;
}

function currentSectionLabel(pathname: string): string {
  const clean = pathname.replace(/\/+$/, "");
  if (clean === "") return "Inicio";
  const match = NAV_ITEMS.find((item) => item.segment && clean.startsWith(`/${item.segment}`));
  return match ? match.label : "Panel";
}

export default function AdminTopbar({ user, onOpenMenu }: AdminTopbarProps) {
  const location = useLocation();
  const section = currentSectionLabel(location.pathname);
  const { data } = useNexora();
  const companyName =
    (data.quoteTemplates.find((item) => item.isDefault) ?? data.quoteTemplates[0])?.companyName ||
    "Nexora Digital";

  return (
    <header className="sticky top-0 z-30 border-b border-background-200 bg-background-50/95 backdrop-blur">
      <div className="brand-hairline h-[2px] w-full" aria-hidden="true" />
      <div className="flex h-14 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Abrir menú"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-background-300 text-foreground-700 transition-colors hover:bg-background-200 lg:hidden"
          >
            <i className="ri-menu-line text-lg" aria-hidden="true" />
          </button>
          <BrandMark tone="dark" size="sm" className="hidden lg:flex" />
          <div className="min-w-0 lg:border-l lg:border-background-300 lg:pl-3">
            <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-primary-700">
              {companyName}
            </p>
            <p className="truncate text-sm font-semibold text-foreground-950">{section}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-accent-300 bg-accent-50 px-2.5 py-1 text-[11px] font-medium text-accent-900 sm:inline-flex">
            <i className="ri-flask-line" aria-hidden="true" />
            Demostración
          </span>
          <div className="flex items-center gap-2 rounded-full border border-background-300 bg-background-100 py-1 pl-1 pr-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground-950 text-[11px] font-semibold text-accent-400">
              {user.name
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </span>
            <span className="hidden text-[12px] font-medium text-foreground-800 sm:inline">
              {user.roleLabel}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}