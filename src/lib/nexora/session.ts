import type { Role, SessionUser } from "@/lib/nexora/types";

const STORAGE_KEY = "nexora-panel-session-v3";

export const ROLE_SCOPES: Record<Role, string[]> = {
  control: [
    "",
    "clientes",
    "cotizaciones",
    "suscripciones",
    "pagos",
    "proyectos",
    "soporte",
    "configuracion",
    "usuarios",
  ],
  admin: ["", "clientes", "cotizaciones", "suscripciones", "pagos", "proyectos", "soporte", "configuracion"],
  finanzas: ["", "clientes", "cotizaciones", "suscripciones", "pagos", "proyectos"],
  soporte: ["", "soporte", "clientes"],
};

/** Secciones que se pueden otorgar individualmente. Usuarios queda fuera: es exclusivo de Control total. */
export const PERMISSION_SECTIONS: { segment: string; label: string; icon: string; description: string }[] = [
  { segment: "clientes", label: "Clientes", icon: "ri-building-2-line", description: "Fichas, contactos e historial" },
  { segment: "cotizaciones", label: "Cotizaciones", icon: "ri-file-list-3-line", description: "Propuestas y aprobaciones" },
  { segment: "suscripciones", label: "Suscripciones", icon: "ri-repeat-2-line", description: "Planes de soporte y plataforma" },
  { segment: "pagos", label: "Pagos", icon: "ri-bank-card-line", description: "Cobros, períodos y referencias" },
  { segment: "proyectos", label: "Proyectos", icon: "ri-stack-line", description: "Tareas, gastos y reparto" },
  { segment: "soporte", label: "Soporte", icon: "ri-customer-service-2-line", description: "Tickets y responsables" },
  {
    segment: "configuracion",
    label: "Mi empresa",
    icon: "ri-building-4-line",
    description: "Datos de Nexora en documentos y correos",
  },
];

export const ROLE_DESCRIPTION: Record<Role, string> = {
  control: "Control absoluto del panel: clientes, suscripciones, pagos, proyectos, soporte y gestión de usuarios.",
  admin: "Acceso completo a todas las secciones del panel.",
  finanzas: "Clientes, suscripciones, pagos y proyectos. Sin gestión de soporte.",
  soporte: "Tickets de soporte y lectura de clientes. Sin acceso a pagos ni suscripciones.",
};

export const MANAGE_SCOPES: Record<Role, string[]> = {
  control: ["clientes", "cotizaciones", "suscripciones", "pagos", "proyectos", "soporte", "configuracion", "usuarios"],
  admin: ["clientes", "cotizaciones", "suscripciones", "pagos", "proyectos", "soporte", "configuracion"],
  finanzas: ["clientes", "cotizaciones", "suscripciones", "pagos", "proyectos"],
  soporte: ["soporte"],
};

/** Secciones que el usuario puede abrir. La gestión de usuarios es exclusiva de Control total. */
export function allowedSegments(user: Pick<SessionUser, "role" | "permissions"> | null | undefined): string[] {
  if (!user) return [];
  const base = ROLE_SCOPES[user.role] ?? [];
  if (user.role === "control") return base;

  const custom = (user.permissions ?? []).filter(
    (segment) => ROLE_SCOPES.control.includes(segment) && segment !== "usuarios",
  );
  if (custom.length > 0) return Array.from(new Set(["", ...custom]));
  return base.filter((segment) => segment !== "usuarios");
}

export function canAccess(user: Pick<SessionUser, "role" | "permissions"> | null | undefined, segment: string): boolean {
  return allowedSegments(user).includes(segment);
}

export function canManage(
  user: Pick<SessionUser, "role" | "permissions"> | null | undefined,
  segment: string,
): boolean {
  if (!user) return false;
  if (!canAccess(user, segment)) return false;
  if (user.role === "control") return true;
  if ((user.permissions ?? []).length > 0) return true;
  return MANAGE_SCOPES[user.role].includes(segment);
}

export function loadSession(): SessionUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionUser;
    if (!parsed?.id || !parsed?.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(user: SessionUser): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    /* almacenamiento no disponible */
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* almacenamiento no disponible */
  }
}