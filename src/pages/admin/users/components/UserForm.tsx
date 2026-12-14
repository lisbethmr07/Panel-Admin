import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextInput } from "@/components/base/FormField";
import PermissionPicker from "@/pages/admin/users/components/PermissionPicker";
import type { ManagedUser, Role } from "@/lib/nexora/types";
import { ROLE_DESCRIPTION, ROLE_SCOPES } from "@/lib/nexora/session";
import { ROLE_LABEL, ROLE_OPTIONS } from "@/lib/nexora/users";

interface UserFormProps {
  initial: ManagedUser;
  onCancel: () => void;
  onSubmit: (user: ManagedUser) => void;
}

export default function UserForm({ initial, onCancel, onSubmit }: UserFormProps) {
  const initialRole = (initial.role === "pendiente" ? "soporte" : initial.role) as Role;
  const initialPermissions =
    (initial.permissions ?? []).length > 0
      ? initial.permissions
      : ROLE_SCOPES[initialRole].filter((segment) => segment !== "" && segment !== "usuarios");

  const [form, setForm] = useState({
    name: initial.name,
    role: initialRole,
    active: initial.active,
    permissions: initialPermissions,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const update = (key: keyof typeof form, value: string | boolean | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setFormError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setErrors({ name: "Escribe el nombre completo." });
      setFormError("Revisa los campos marcados antes de guardar.");
      return;
    }
    onSubmit({
      ...initial,
      name: form.name.trim(),
      role: form.role,
      roleLabel: ROLE_LABEL[form.role],
      active: form.active,
      permissions: form.role === "control" ? [] : form.permissions,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
        <i className="ri-shield-user-line mt-0.5" aria-hidden="true" />
        <span>
          La contraseña se administra en el acceso de la persona, no en este panel. Aquí defines su rol y a qué
          secciones puede entrar.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nombre completo" htmlFor="user-name" required error={errors.name} className="sm:col-span-2">
          <TextInput
            id="user-name"
            name="name"
            value={form.name}
            hasError={Boolean(errors.name)}
            placeholder="Ej. Jose Omar Hurtado"
            onChange={(event) => update("name", event.target.value)}
          />
        </Field>

        <Field label="Correo de acceso" htmlFor="user-email">
          <TextInput id="user-email" name="email" value={initial.email} readOnly disabled />
        </Field>

        <Field label="Rol" htmlFor="user-role" hint={ROLE_DESCRIPTION[form.role]}>
          <SelectInput
            id="user-role"
            name="role"
            value={form.role}
            onChange={(event) => update("role", event.target.value)}
          >
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABEL[role]}
              </option>
            ))}
          </SelectInput>
        </Field>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-foreground-700">Secciones habilitadas</p>
        <PermissionPicker
          value={form.permissions}
          onChange={(next) => update("permissions", next)}
          disabled={form.role === "control"}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 rounded-md border border-background-300 bg-background-50 px-3 py-2.5">
        <input
          type="checkbox"
          name="active"
          checked={form.active}
          onChange={(event) => update("active", event.target.checked)}
          className="h-4 w-4 accent-primary-600"
        />
        <span className="text-[12px] text-foreground-700">Cuenta activa (puede iniciar sesión en el panel)</span>
      </label>

      {formError && <FormError message={formError} />}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-check-line">
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}