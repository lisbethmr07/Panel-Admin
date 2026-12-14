import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextInput } from "@/components/base/FormField";
import type { Customer, CustomerStatus } from "@/lib/nexora/types";
import { slugId } from "@/lib/nexora/format";

interface CustomerFormProps {
  initial?: Customer;
  onCancel: () => void;
  onSubmit: (customer: Customer) => void;
}

export default function CustomerForm({ initial, onCancel, onSubmit }: CustomerFormProps) {
  const primary = initial?.contacts.find((contact) => contact.primary) ?? initial?.contacts[0];

  const [form, setForm] = useState({
    company: initial?.company ?? "",
    industry: initial?.industry ?? "",
    country: initial?.country ?? "Guatemala",
    city: initial?.city ?? "",
    taxId: initial?.taxId ?? "",
    status: (initial?.status ?? "prospecto") as CustomerStatus,
    contactName: primary?.name ?? "",
    contactRole: primary?.role ?? "",
    contactEmail: primary?.email === "—" ? "" : primary?.email ?? "",
    contactPhone: primary?.phone === "—" ? "" : primary?.phone ?? "",
    services: initial?.services.join(", ") ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setFormError("");
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.company.trim()) next.company = "Indica el nombre de la empresa.";
    if (!form.industry.trim()) next.industry = "Describe el giro o industria.";
    if (!form.city.trim()) next.city = "Indica la ciudad.";
    if (!initial && !form.contactName.trim()) next.contactName = "Agrega al menos un contacto.";
    if (form.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.contactEmail)) {
      next.contactEmail = "El correo no tiene un formato válido.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setFormError("Revisa los campos marcados antes de guardar.");
      return false;
    }
    return true;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    const services = form.services
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const contactId = primary?.id ?? slugId("ct");
    const contact = {
      id: contactId,
      name: form.contactName.trim() || primary?.name || "Contacto",
      role: form.contactRole.trim() || primary?.role || "Contacto principal",
      email: form.contactEmail.trim() || primary?.email || "—",
      phone: form.contactPhone.trim() || primary?.phone || "—",
      primary: true,
    };

    if (initial) {
      const others = initial.contacts.filter((item) => item.id !== contactId);
      onSubmit({
        ...initial,
        company: form.company.trim(),
        industry: form.industry.trim(),
        country: form.country.trim() || "Guatemala",
        city: form.city.trim(),
        taxId: form.taxId.trim() || "—",
        status: form.status,
        contacts: primary ? [contact, ...others] : [...others, contact],
        services,
      });
      return;
    }

    onSubmit({
      id: slugId("cust"),
      company: form.company.trim(),
      industry: form.industry.trim(),
      country: form.country.trim() || "Guatemala",
      city: form.city.trim(),
      taxId: form.taxId.trim() || "—",
      status: form.status,
      since: new Date().toISOString().slice(0, 10),
      contacts: [contact],
      services,
      notes: [],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Empresa" htmlFor="c-company" required error={errors.company} className="sm:col-span-2">
          <TextInput
            id="c-company"
            name="company"
            value={form.company}
            hasError={Boolean(errors.company)}
            placeholder="Ej. Clínica San Rafael"
            onChange={(event) => update("company", event.target.value)}
          />
        </Field>
        <Field label="Industria o giro" htmlFor="c-industry" required error={errors.industry}>
          <TextInput
            id="c-industry"
            name="industry"
            value={form.industry}
            hasError={Boolean(errors.industry)}
            placeholder="Ej. Salud · Clínica privada"
            onChange={(event) => update("industry", event.target.value)}
          />
        </Field>
        <Field label="NIT / Identificación" htmlFor="c-tax">
          <TextInput
            id="c-tax"
            name="tax_id"
            value={form.taxId}
            placeholder="GT-0000000-0"
            onChange={(event) => update("taxId", event.target.value)}
          />
        </Field>
        <Field label="País" htmlFor="c-country">
          <TextInput
            id="c-country"
            name="country"
            value={form.country}
            onChange={(event) => update("country", event.target.value)}
          />
        </Field>
        <Field label="Ciudad" htmlFor="c-city" required error={errors.city}>
          <TextInput
            id="c-city"
            name="city"
            value={form.city}
            hasError={Boolean(errors.city)}
            placeholder="Ej. Ciudad de Guatemala"
            onChange={(event) => update("city", event.target.value)}
          />
        </Field>
        <Field label="Estado" htmlFor="c-status">
          <SelectInput
            id="c-status"
            name="status"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            <option value="prospecto">Prospecto</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </SelectInput>
        </Field>
        <Field
          label="Servicios (separados por coma)"
          htmlFor="c-services"
          hint="Ej. Plataforma clínica, Soporte prioritario"
        >
          <TextInput
            id="c-services"
            name="services"
            value={form.services}
            placeholder="Plataforma clínica, Soporte"
            onChange={(event) => update("services", event.target.value)}
          />
        </Field>
      </div>

      <div className="rounded-md border border-background-200 bg-background-100 p-3">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
          {initial ? "Contacto principal (editable)" : "Contacto principal"}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Nombre" htmlFor="c-contact-name" required={!initial} error={errors.contactName}>
            <TextInput
              id="c-contact-name"
              name="contact_name"
              value={form.contactName}
              hasError={Boolean(errors.contactName)}
              placeholder="Ej. Mariana Ruiz"
              onChange={(event) => update("contactName", event.target.value)}
            />
          </Field>
          <Field label="Cargo" htmlFor="c-contact-role">
            <TextInput
              id="c-contact-role"
              name="contact_role"
              value={form.contactRole}
              placeholder="Ej. Directora médica"
              onChange={(event) => update("contactRole", event.target.value)}
            />
          </Field>
          <Field label="Correo" htmlFor="c-contact-email" error={errors.contactEmail}>
            <TextInput
              id="c-contact-email"
              name="email"
              type="email"
              value={form.contactEmail}
              hasError={Boolean(errors.contactEmail)}
              placeholder="nombre@empresa.com"
              onChange={(event) => update("contactEmail", event.target.value)}
            />
          </Field>
          <Field label="Teléfono" htmlFor="c-contact-phone">
            <TextInput
              id="c-contact-phone"
              name="contact_phone"
              value={form.contactPhone}
              placeholder="+502 0000 0000"
              onChange={(event) => update("contactPhone", event.target.value)}
            />
          </Field>
        </div>
        {initial && (
          <p className="mt-2 text-[11px] leading-relaxed text-foreground-500">
            Para gestionar el resto de contactos usa el botón “Contactos” en la ficha del cliente.
          </p>
        )}
      </div>

      {formError && <FormError message={formError} />}

      <div className="flex flex-col gap-1.5 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-check-line">
          {initial ? "Guardar cambios" : "Guardar cliente"}
        </Button>
      </div>
    </form>
  );
}