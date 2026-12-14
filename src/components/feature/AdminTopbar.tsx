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

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end gap-0.5">
            <p className="text-sm font-medium text-foreground-900">{user.name}</p>
            <p className="text-xs text-foreground-500">{user.roleLabel}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-primary-700 text-xs font-semibold text-background-50 ring-2 ring-background-200">
            {user.name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")}
          </div>
        </div>
      </div>
    </header>
  );
}