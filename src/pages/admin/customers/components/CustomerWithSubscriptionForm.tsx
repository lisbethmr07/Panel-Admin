import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextInput } from "@/components/base/FormField";
import type { Customer, CustomerStatus, Subscription, Currency } from "@/lib/nexora/types";
import { slugId } from "@/lib/nexora/format";
import { getCurrencyLabel } from "@/lib/nexora/currency";

interface CustomerWithSubscriptionFormProps {
  initial?: Customer;
  onCancel: () => void;
  onSubmit: (customer: Customer, subscriptions: Subscription[]) => void;
}

export default function CustomerWithSubscriptionForm({
  initial,
  onCancel,
  onSubmit,
}: CustomerWithSubscriptionFormProps) {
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

  const [subscriptions, setSubscriptions] = useState<
    Array<{
      service: "plataforma" | "soporte";
      planName: string;
      amount: string;
      billingCycle: "mensual" | "anual";
      currency: Currency;
    }>
  >([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setFormError("");
  };

  const addSubscription = () => {
    setSubscriptions((prev) => [
      ...prev,
      { service: "plataforma", planName: "", amount: "", billingCycle: "mensual", currency: "USD" },
    ]);
  };

  const updateSubscription = (
    index: number,
    key: keyof (typeof subscriptions)[0],
    value: string
  ) => {
    setSubscriptions((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const removeSubscription = (index: number) => {
    setSubscriptions((prev) => prev.filter((_, i) => i !== index));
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

    // Validar suscripciones si status es activo
    if (form.status === "activo") {
      subscriptions.forEach((sub, i) => {
        if (!sub.planName.trim()) {
          next[`sub-plan-${i}`] = "El nombre del plan es requerido.";
        }
        if (!sub.amount || Number(sub.amount) <= 0) {
          next[`sub-amount-${i}`] = "El monto debe ser mayor a 0.";
        }
      });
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

    const customer: Customer = initial
      ? {
          ...initial,
          company: form.company.trim(),
          industry: form.industry.trim(),
          country: form.country.trim() || "Guatemala",
          city: form.city.trim(),
          taxId: form.taxId.trim() || "—",
          status: form.status,
          contacts: primary ? [contact, ...initial.contacts.filter((c) => c.id !== contactId)] : [...initial.contacts, contact],
          services,
        }
      : {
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
        };

    // Crear suscripciones si es cliente activo
    const newSubscriptions: Subscription[] = subscriptions.map((sub) => ({
      id: slugId("sub"),
      customerId: customer.id,
      service: sub.service,
      planName: sub.planName,
      amount: Number(sub.amount),
      currency: sub.currency,
      billingCycle: sub.billingCycle,
      startDate: new Date().toISOString().slice(0, 10),
      nextRenewal: calculateNextRenewal(sub.billingCycle),
      status: "activa",
      seats: 1,
      pricePerSeat: Number(sub.amount),
      includedUnits: 1,
      unitLabel: "usuario",
      notes: "",
      changes: [],
    }));

    onSubmit(customer, newSubscriptions);
  };

  const calculateNextRenewal = (billingCycle: "mensual" | "anual"): string => {
    const today = new Date();
    if (billingCycle === "mensual") {
      today.setMonth(today.getMonth() + 1);
    } else {
      today.setFullYear(today.getFullYear() + 1);
    }
    return today.toISOString().slice(0, 10);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      {/* Datos del cliente */}
      <div>
        <h3 className="mb-3 text-base font-semibold text-foreground-900 flex items-center gap-2">
          <i className="ri-building-2-line"></i>
          Datos del cliente
        </h3>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
              onChange={(event) => update("status", event.target.value as CustomerStatus)}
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
            className="sm:col-span-2"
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
      </div>

      {/* Contacto principal */}
      <div className="rounded-md border border-background-200 bg-background-100 p-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
          {initial ? "Contacto principal (editable)" : "Contacto principal"}
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
            Para gestionar el resto de contactos usa el botón "Contactos" en la ficha del cliente.
          </p>
        )}
      </div>

      {/* Suscripciones (solo si es activo) */}
      {form.status === "activo" && (
        <div className="rounded-md border border-primary-200 bg-primary-50 p-3">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-foreground-900 flex items-center gap-2">
              <i className="ri-repeat-2-line"></i>
              Suscripciones y planes de pago
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon="ri-add-line"
              onClick={addSubscription}
            >
              Agregar plan
            </Button>
          </div>

          {subscriptions.length === 0 ? (
            <p className="text-sm text-foreground-500 italic">
              Haz click en "Agregar plan" para definir las suscripciones de este cliente.
            </p>
          ) : (
            <div className="space-y-2">
              {subscriptions.map((sub, index) => (
                <div
                  key={index}
                  className="bg-white p-2 rounded border border-primary-200 flex flex-col gap-2"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <label className="block text-xs font-medium text-foreground-700 mb-1">
                        Servicio
                      </label>
                      <SelectInput
                        value={sub.service}
                        onChange={(e) =>
                          updateSubscription(index, "service", e.target.value)
                        }
                      >
                        <option value="plataforma">Plataforma</option>
                        <option value="soporte">Soporte</option>
                      </SelectInput>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-foreground-700 mb-1">
                        Nombre del plan
                      </label>
                      <TextInput
                        placeholder="Ej. Plan profesional"
                        value={sub.planName}
                        hasError={Boolean(errors[`sub-plan-${index}`])}
                        onChange={(e) =>
                          updateSubscription(index, "planName", e.target.value)
                        }
                      />
                      {errors[`sub-plan-${index}`] && (
                        <p className="mt-1 text-xs text-red-600">{errors[`sub-plan-${index}`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-foreground-700 mb-1">
                        Monto
                      </label>
                      <TextInput
                        type="number"
                        placeholder="99.99"
                        value={sub.amount}
                        hasError={Boolean(errors[`sub-amount-${index}`])}
                        onChange={(e) =>
                          updateSubscription(index, "amount", e.target.value)
                        }
                      />
                      {errors[`sub-amount-${index}`] && (
                        <p className="mt-1 text-xs text-red-600">{errors[`sub-amount-${index}`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-foreground-700 mb-1">
                        Moneda
                      </label>
                      <SelectInput
                        value={sub.currency}
                        onChange={(e) =>
                          updateSubscription(index, "currency", e.target.value)
                        }
                      >
                        <option value="USD">USD ($)</option>
                        <option value="DOP">DOP (RD$)</option>
                      </SelectInput>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-foreground-700 mb-1">
                        Ciclo de facturación
                      </label>
                      <SelectInput
                        value={sub.billingCycle}
                        onChange={(e) =>
                          updateSubscription(index, "billingCycle", e.target.value)
                        }
                      >
                        <option value="mensual">Mensual</option>
                        <option value="anual">Anual</option>
                      </SelectInput>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeSubscription(index)}
                      className="text-xs text-red-600 hover:text-red-700 font-medium"
                    >
                      <i className="ri-delete-bin-line mr-1"></i>
                      Eliminar plan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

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
