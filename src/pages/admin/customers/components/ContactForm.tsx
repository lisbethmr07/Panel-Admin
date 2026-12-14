import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, TextInput } from "@/components/base/FormField";
import type { Contact } from "@/lib/nexora/types";
import { slugId } from "@/lib/nexora/format";

interface ContactFormProps {
  initial?: Contact;
  onCancel: () => void;
  onSubmit: (contact: Contact) => void;
}

export default function ContactForm({ initial, onCancel, onSubmit }: ContactFormProps) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    role: initial?.role ?? "",
    email: initial?.email === "—" ? "" : initial?.email ?? "",
    phone: initial?.phone === "—" ? "" : initial?.phone ?? "",
    primary: Boolean(initial?.primary),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Indica el nombre del contacto.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) {
      next.email = "El correo no tiene un formato válido.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      id: initial?.id ?? slugId("ct"),
      name: form.name.trim(),
      role: form.role.trim() || "Contacto",
      email: form.email.trim() || "—",
      phone: form.phone.trim() || "—",
      primary: form.primary,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nombre" htmlFor="ct-name" required error={errors.name}>
          <TextInput
            id="ct-name"
            name="contact_name"
            value={form.name}
            hasError={Boolean(errors.name)}
            placeholder="Ej. Mariana Ruiz"
            onChange={(event) => update("name", event.target.value)}
          />
        </Field>
        <Field label="Cargo" htmlFor="ct-role">
          <TextInput
            id="ct-role"
            name="contact_role"
            value={form.role}
            placeholder="Ej. Directora médica"
            onChange={(event) => update("role", event.target.value)}
          />
        </Field>
        <Field label="Correo" htmlFor="ct-email" error={errors.email}>
          <TextInput
            id="ct-email"
            name="email"
            type="email"
            value={form.email}
            hasError={Boolean(errors.email)}
            placeholder="nombre@empresa.com"
            onChange={(event) => update("email", event.target.value)}
          />
        </Field>
        <Field label="Teléfono" htmlFor="ct-phone">
          <TextInput
            id="ct-phone"
            name="contact_phone"
            value={form.phone}
            placeholder="+502 0000 0000"
            onChange={(event) => update("phone", event.target.value)}
          />
        </Field>
      </div>

      <label htmlFor="ct-primary" className="flex cursor-pointer items-start gap-2 text-xs text-foreground-700">
        <input
          id="ct-primary"
          name="contact_primary"
          type="checkbox"
          checked={form.primary}
          onChange={(event) => update("primary", event.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 accent-primary-600"
        />
        Marcar como contacto principal
      </label>

      {(errors.name || errors.email) && <FormError message="Revisa el nombre y el formato del correo." />}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-check-line">
          {initial ? "Guardar contacto" : "Agregar contacto"}
        </Button>
      </div>
    </form>
  );
}