import { useCallback, useEffect, useMemo, useState } from "react";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import PageHeader from "@/components/base/PageHeader";
import SearchInput from "@/components/base/SearchInput";
import { SelectInput } from "@/components/base/FormField";
import StatCard, { EmptyState } from "@/components/base/StatCard";
import UserForm from "@/pages/admin/users/components/UserForm";
import NewUserForm from "@/pages/admin/users/components/NewUserForm";
import { fetchProfiles, updateProfileRow } from "@/lib/nexora/api";
import { createUserAccount, deleteUserAccount } from "@/lib/nexora/accounts";
import { loadSession, PERMISSION_SECTIONS } from "@/lib/nexora/session";
import { formatDate } from "@/lib/nexora/format";
import { mapProfile, ROLE_LABEL, ROLE_OPTIONS } from "@/lib/nexora/users";
import type { ManagedUser, Role } from "@/lib/nexora/types";

function permissionSummary(user: ManagedUser): string {
  if (user.role === "control") return "Acceso total";
  if (user.permissions.length === 0) return "Según su rol";
  const labels = PERMISSION_SECTIONS.filter((section) => user.permissions.includes(section.segment)).map(
    (section) => section.label,
  );
  if (labels.length === 0) return "Solo inicio";
  return labels.join(" · ");
}

export default function UsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"todos" | Role | "pendiente">("todos");
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ManagedUser | null>(null);
  const [busy, setBusy] = useState(false);

  const session = loadSession();

  const loadData = useCallback(async () => {
    try {
      setError("");
      const rows = await fetchProfiles();
      setUsers(rows.map(mapProfile));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos cargar los usuarios del panel.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleUpdate = async (user: ManagedUser) => {
    setBusy(true);
    try {
      await updateProfileRow(user.id, {
        full_name: user.name,
        role: user.role,
        active: user.active,
        permissions: user.role === "control" ? [] : user.permissions,
      });
      setEditing(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos guardar los cambios.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteUserAccount(deleting.id);
      setDeleting(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos eliminar el acceso.");
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async (input: {
    name: string;
    email: string;
    password: string;
    role: Role;
    permissions: string[];
  }) => {
    await createUserAccount(input);
    setCreating(false);
    await loadData();
  };

  const counts = {
    total: users.length,
    control: users.filter((user) => user.role === "control").length,
    active: users.filter((user) => user.active).length,
    pending: users.filter((user) => user.role === "pendiente").length,
  };

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return users
      .filter((user) => (roleFilter === "todos" ? true : user.role === roleFilter))
      .filter((user) => {
        if (!term) return true;
        return `${user.name} ${user.email} ${user.roleLabel}`.toLowerCase().includes(term);
      });
  }, [users, query, roleFilter]);

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Accesos y permisos"
        title="Usuarios"
        description="Cuentas con acceso al panel. Solo las cuentas de Control tota pueden crear usuarios y definir a qué secciones entra cada uno."
        actions={
          <Button icon="ri-user-add-line" onClick={() => setCreating(true)}>
            Nuevo usuario
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Usuarios" value={String(counts.total)} hint="Cuentas registradas" icon="ri-team-line" tone="primary" />
        <StatCard label="Control total" value={String(counts.control)} hint="Acceso absoluto al panel" icon="ri-shield-keyhole-line" tone="accent" />
        <StatCard label="Activos" value={String(counts.active)} hint="Pueden iniciar sesión" icon="ri-checkbox-circle-line" tone="secondary" />
        <StatCard label="Por aprobar" value={String(counts.pending)} hint="Esperando asignación de rol" icon="ri-user-follow-line" />
      </div>

      <div className="mb-4 flex items-start gap-2 rounded-lg border border-secondary-200 bg-secondary-50 px-4 py-3 text-[11px] leading-relaxed text-secondary-900">
        <i className="ri-user-add-line mt-0.5" aria-hidden="true" />
        <span>
          <strong>Para sumar a alguien al equipo:</strong> usa <em>Nuevo usuario</em> para crear su acceso con
          correo y contraseña temporal, y marca las secciones que podrá usar. Si alguien se registra por su cuenta,
          aparecerá como <em>Pendiente</em> hasta que le asignes un rol.
        </span>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-md border border-primary-300 bg-primary-50 px-3 py-2 text-xs text-primary-800">
          <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-background-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Buscar por nombre, correo o rol…"
            label="Buscar usuarios"
          />
          <div className="flex items-center gap-2">
            <label htmlFor="user-role-filter" className="text-[11px] text-foreground-500">
              Rol
            </label>
            <SelectInput
              id="user-role-filter"
              name="role_filter"
              value={roleFilter}
              className="w-44"
              onChange={(event) => setRoleFilter(event.target.value as "todos" | Role | "pendiente")}
            >
              <option value="todos">Todos</option>
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABEL[role]}
                </option>
              ))}
              <option value="pendiente">Pendiente</option>
            </SelectInput>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-foreground-500">
            <i className="ri-loader-4-line animate-spin text-lg text-primary-700" aria-hidden="true" />
            Cargando usuarios…
          </div>
        ) : rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon="ri-team-line"
              title="Sin usuarios que coincidan"
              description="Cambia el filtro o pide a la persona que cree su acceso desde la pantalla de inicio de sesión."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100 text-[10px] uppercase tracking-[0.1em] text-foreground-500">
                    <th className="px-4 py-2.5 font-semibold">Usuario</th>
                    <th className="px-3 py-2.5 font-semibold">Correo</th>
                    <th className="px-3 py-2.5 font-semibold">Rol</th>
                    <th className="px-3 py-2.5 font-semibold">Permisos</th>
                    <th className="px-3 py-2.5 font-semibold">Estado</th>
                    <th className="px-3 py-2.5 font-semibold">Alta</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-200">
                  {rows.map((user) => (
                    <tr key={user.id} className="align-middle hover:bg-background-100/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[11px] font-semibold text-primary-800">
                            {user.name
                              .split(" ")
                              .slice(0, 2)
                              .map((part) => part[0])
                              .join("")}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] font-semibold text-foreground-950">
                              {user.name}
                            </span>
                            {session?.id === user.id && (
                              <span className="text-[10px] font-medium text-primary-700">Tu sesión</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[12px] text-foreground-700">{user.email}</td>
                      <td className="px-3 py-3">
                        <Badge tone={user.role === "control" ? "danger" : user.role === "pendiente" ? "neutral" : "info"}>
                          {user.roleLabel}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-[11px] leading-snug text-foreground-600">
                        {permissionSummary(user)}
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={user.active ? "positive" : "neutral"}>{user.active ? "Activo" : "Inactivo"}</Badge>
                      </td>
                      <td className="px-3 py-3 text-[12px] text-foreground-600">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            aria-label={`Editar ${user.name}`}
                            title="Editar usuario"
                            onClick={() => setEditing(user)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                          >
                            <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Eliminar ${user.name}`}
                            title="Eliminar usuario"
                            onClick={() => setDeleting(user)}
                            disabled={session?.id === user.id}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-background-200 md:hidden">
              {rows.map((user) => (
                <li key={user.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-foreground-950">{user.name}</p>
                      <p className="mt-0.5 truncate text-[11px] text-foreground-500">{user.email}</p>
                    </div>
                    <Badge tone={user.active ? "positive" : "neutral"}>{user.active ? "Activo" : "Inactivo"}</Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone={user.role === "control" ? "danger" : user.role === "pendiente" ? "neutral" : "info"}>
                      {user.roleLabel}
                    </Badge>
                    <span className="text-[11px] text-foreground-500">Alta {formatDate(user.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-foreground-600">
                    <span className="text-foreground-400">Permisos: </span>
                    {permissionSummary(user)}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5">
                    <Button size="sm" variant="outline" icon="ri-pencil-line" onClick={() => setEditing(user)}>
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="ri-delete-bin-line"
                      disabled={session?.id === user.id}
                      onClick={() => setDeleting(user)}
                    >
                      Eliminar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Nuevo usuario"
        subtitle="Crea el acceso y elige a qué secciones puede entrar."
        width="lg"
      >
        {creating && <NewUserForm onCancel={() => setCreating(false)} onCreate={handleCreate} />}
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar usuario"
        subtitle="Define el rol y si la cuenta puede iniciar sesión en el panel."
        width="lg"
      >
        {editing && (
          <UserForm initial={editing} onCancel={() => setEditing(null)} onSubmit={(user) => void handleUpdate(user)} />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Eliminar usuario"
        message={
          deleting
            ? `Se eliminará el perfil de ${deleting.name}. Ya no podrá entrar al panel. Esta acción no se puede deshacer.`
            : ""
        }
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!busy) void handleDelete();
        }}
      />
    </div>
  );
}