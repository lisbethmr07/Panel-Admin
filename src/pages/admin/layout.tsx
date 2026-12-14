import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "@/components/feature/AdminSidebar";
import AdminTopbar from "@/components/feature/AdminTopbar";
import DataGate from "@/pages/admin/components/DataGate";
import LoginScreen from "@/pages/admin/components/LoginScreen";
import { restoreSession, signOut } from "@/lib/nexora/auth";
import { NexoraProvider } from "@/lib/nexora/store";
import { canAccess, loadSession } from "@/lib/nexora/session";
import type { SessionUser } from "@/lib/nexora/types";

export default function AdminLayout() {
  const [user, setUser] = useState<SessionUser | null>(() => loadSession());
  const [checking, setChecking] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const segment = useMemo(() => location.pathname.split("/").filter(Boolean)[0] ?? "", [location.pathname]);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then((session) => {
        if (active) setUser(session);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = (nextUser: SessionUser) => {
    setUser(nextUser);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    setUser(null);
    await signOut();
  };

  if (checking && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-100">
        <div className="flex flex-col items-center gap-3 text-foreground-500">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-background-300 bg-background-50">
            <i className="ri-loader-4-line animate-spin text-lg text-primary-700" aria-hidden="true" />
          </span>
          <p className="text-sm">Verificando tu sesión…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const allowed = canAccess(user, segment);

  return (
    <NexoraProvider>
      <div className="min-h-screen bg-background-100">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
          <AdminSidebar user={user} onLogout={handleLogout} />
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-foreground-950/60"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[82%]">
              <AdminSidebar user={user} onLogout={handleLogout} onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>
        )}

        <div className="lg:pl-64">
          <AdminTopbar user={user} onOpenMenu={() => setMenuOpen(true)} />
          <main className="mx-auto w-full max-w-[1440px] px-4 py-5 md:px-6 md:py-6">
            <DataGate>
              {allowed ? (
                <Outlet />
              ) : (
                <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
                  <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                    <i className="ri-lock-2-line text-xl" aria-hidden="true" />
                  </span>
                  <h1 className="text-lg font-semibold text-foreground-900">Sección restringida</h1>
                  <p className="mx-auto mt-2 max-w-md text-sm text-foreground-500">
                    Tu perfil (<span className="font-medium">{user.roleLabel}</span>) no tiene acceso a esta
                    sección. Si necesitas entrar, solicita permisos a la dirección de Nexora.
                  </p>
                  <Link
                    to="/"
                    className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-background-50 hover:bg-primary-700"
                  >
                    <i className="ri-arrow-left-line" aria-hidden="true" />
                    Volver al inicio
                  </Link>
                </div>
              )}
            </DataGate>
          </main>
        </div>
      </div>
    </NexoraProvider>
  );
}