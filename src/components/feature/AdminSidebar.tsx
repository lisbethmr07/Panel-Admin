import { NavLink } from "react-router-dom";
import BrandLogo from "@/components/feature/BrandLogo";
import { NAV_ITEMS } from "@/lib/nexora/nav";
import { allowedSegments } from "@/lib/nexora/session";
import { useNexora } from "@/lib/nexora/store";
import { overduePayments, upcomingRenewals } from "@/lib/nexora/calc";
import type { SessionUser } from "@/lib/nexora/types";

interface AdminSidebarProps {
  user: SessionUser;
  onLogout: () => void;
  onNavigate?: () => void;
}

export default function AdminSidebar({ user, onLogout, onNavigate }: AdminSidebarProps) {
  const { data } = useNexora();
  const allowed = allowedSegments(user);
  const items = NAV_ITEMS.filter((item) => allowed.includes(item.segment));
  const renewals = upcomingRenewals(data.subscriptions, 30);
  const overdue = overduePayments(data.payments);

  return (
    <div className="brand-ink flex h-full flex-col bg-foreground-950 text-background-100">
      <div className="px-5 pb-5 pt-6">
        <BrandLogo tone="light" size="md" />
        <p className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-background-500">
          <span className="h-px w-4 bg-accent-500/70" aria-hidden="true" />
          Panel administrativo
        </p>
      </div>

      <nav aria-label="Secciones del panel" className="scroll-slim flex-1 overflow-y-auto px-3">
        <ul className="space-y-0.5">
          {items.map((item) => (
            <li key={item.segment}>
              <NavLink to={item.to} end={item.to === "/"} onClick={onNavigate}>
                {({ isActive }) => (
                  <span
                    className={`relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? "bg-background-50/10 font-medium text-background-50"
                        : "text-background-300 hover:bg-background-50/5 hover:text-background-50"
                    }`}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-accent-500"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`flex h-5 w-5 items-center justify-center ${
                        isActive ? "text-accent-400" : "text-background-400"
                      }`}
                    >
                      <i className={`${item.icon} text-[17px]`} aria-hidden="true" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {(renewals.length > 0 || overdue.length > 0) && (
          <div className="mt-5 rounded-md border border-background-50/10 bg-background-50/[0.04] p-3">
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-400">
              <i className="ri-notification-3-line" aria-hidden="true" />
              Alertas
            </p>
            <ul className="space-y-2 text-[12px] text-background-300">
              {renewals.length > 0 && (
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400" />
                  <span>
                    <strong className="font-semibold text-background-50">{renewals.length}</strong> renovaciones
                    próximas en 30 días
                  </span>
                </li>
              )}
              {overdue.length > 0 && (
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-400" />
                  <span>
                    <strong className="font-semibold text-background-50">{overdue.length}</strong> pagos vencidos
                    por cobrar
                  </span>
                </li>
              )}
            </ul>
          </div>
        )}
      </nav>

      <div className="border-t border-background-50/10 p-3">
        <div className="flex items-center gap-3 rounded-md px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-500/30 bg-background-50/10 text-[12px] font-semibold text-background-50">
            {user.name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-background-50">{user.name}</p>
            <p className="truncate text-[11px] text-accent-400/90">{user.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-background-400 transition-colors hover:bg-background-50/10 hover:text-background-50"
          >
            <i className="ri-logout-box-r-line" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}