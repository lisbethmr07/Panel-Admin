import type { ProfileRow } from "@/lib/nexora/api";
import type { ManagedUser, Role } from "@/lib/nexora/types";

export const ROLE_LABEL: Record<Role, string> = {
  control: "Control total",
  admin: "Dirección",
  finanzas: "Finanzas",
  soporte: "Soporte",
};

export const PENDING_LABEL = "Pendiente";

/** Roles disponibles al asignar un perfil, de mayor a menor alcance. */
export const ROLE_OPTIONS: Role[] = ["control", "admin", "finanzas", "soporte"];

export function roleLabel(role: string): string {
  return ROLE_LABEL[role as Role] ?? PENDING_LABEL;
}

export function mapProfile(row: ProfileRow): ManagedUser {
  return {
    id: row.id,
    name: row.full_name || row.email,
    email: row.email,
    role: (row.role as Role | "pendiente") ?? "pendiente",
    roleLabel: roleLabel(row.role),
    active: row.active !== false,
    permissions: Array.isArray(row.permissions) ? row.permissions : [],
    createdAt: String(row.created_at ?? "").slice(0, 10),
  };
}