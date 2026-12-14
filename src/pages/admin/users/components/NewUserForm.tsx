import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextInput } from "@/components/base/FormField";
import PermissionPicker from "@/pages/admin/users/components/PermissionPicker";
import { ROLE_DESCRIPTION, ROLE_SCOPES } from "@/lib/nexora/session";
import { ROLE_LABEL, ROLE_OPTIONS } from "@/lib/nexora/users";
import type { Role } from "@/lib/nexora/types";

interface NewUserFormProps {
  onCancel: () => void;
  onCreate: (input: {
    name: string;
    email: string;
    password: string;
    role: Role;
    permissions: string[];
  }) => Promise<void>;
}

function rolePermissions(role: Role): string[] {
  return ROLE_SCOPES[role].filter((segment) => segment !== "" && segment !== "usuarios");
}

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "soporte" as Role,
  permissions: rolePermissions("soporte"),
};

export default function NewUserForm({ onCancel, onCreate }: NewUserFormProps) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (key: keyof typeof form, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setFormError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Escribe el nombre completo.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      nextErrors.email = "Escribe un correo válido.";
    }
    if (form.password.length < 6) nextErrors.password = "Mínimo 6 caracteres.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("Revisa los campos marcados antes de continuar.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      await onCreate({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
        permissions: form.role === "control" ? [] : form.permissions,
      });
      setForm(initialForm);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No pudimos crear el acceso. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4" noValidate>
      <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
        <i className="ri-shield-keyhole-line mt-0.5" aria-hidden="true" />
        <span>
          Solo las cuentas de <strong>Control total</strong> pueden crear accesos. La persona entrará al panel con
          el correo y la contraseña que definas aquí.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nombre completo" htmlFor="new-user-name" required error={errors.name} className="sm:col-span-2">
          <TextInput
            id="new-user-name"
            name="name"
            value={form.name}
            hasError={Boolean(errors.name)}
            placeholder="Ej. Ana Torres"
            autoComplete="off"
            onChange={(event) => update("name", event.target.value)}
          />
        </Field>

        <Field label="Correo de acceso" htmlFor="new-user-email" required error={errors.email}>
          <TextInput
            id="new-user-email"
            name="email"
            type="email"
            value={form.email}
            hasError={Boolean(errors.email)}
            placeholder="persona@estudio.com"
            autoComplete="off"
            onChange={(event) => update("email", event.target.value)}
          />
        </Field>

        <Field
          label="Contraseña temporal"
          htmlFor="new-user-password"
          required
          error={errors.password}
          hint="Mínimo 6 caracteres. Compártela con la persona."
        >
          <TextInput
            id="new-user-password"
            name="password"
            type="text"
            value={form.password}
            hasError={Boolean(errors.password)}
            placeholder="••••••"
            autoComplete="new-password"
            onChange={(event) => update("password", event.target.value)}
          />
        </Field>

        <Field
          label="Rol"
          htmlFor="new-user-role"
          hint={ROLE_DESCRIPTION[form.role]}
          className="sm:col-span-2"
        >
          <SelectInput
            id="new-user-role"
            name="role"
            value={form.role}
            onChange={(event) => {
              const role = event.target.value as Role;
              setForm((prev) => ({
                ...prev,
                role,
                permissions: role === "control" ? [] : rolePermissions(role),
              }));
              setFormError("");
            }}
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
        <p className="mb-2 text-xs font-medium text-foreground-700">¿A qué secciones puede entrar?</p>
        <PermissionPicker
          value={form.permissions}
          onChange={(next) => update("permissions", next)}
          disabled={form.role === "control"}
        />
      </div>

      {formError && <FormError message={formError} />}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-user-add-line" disabled={saving}>
          {saving ? "Creando acceso…" : "Crear usuario"}
        </Button>
      </div>
    </form>
  );
}