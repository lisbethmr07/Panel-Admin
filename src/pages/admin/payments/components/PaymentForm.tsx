import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextInput } from "@/components/base/FormField";
import type { Customer, Payment, PaymentStatus, Subscription } from "@/lib/nexora/types";
import { slugId } from "@/lib/nexora/format";
import { PAYMENT_STATUSES, paymentStatusMeta } from "@/lib/nexora/status";

interface PaymentFormProps {
  customers: Customer[];
  subscriptions: Subscription[];
  initial?: Payment;
  onCancel: () => void;
  onSubmit: (payment: Payment) => void;
}

const todayIso = new Date().toISOString().slice(0, 10);

export default function PaymentForm({
  customers,
  subscriptions,
  initial,
  onCancel,
  onSubmit,
}: PaymentFormProps) {
  const [form, setForm] = useState({
    customerId: initial?.customerId ?? customers[0]?.id ?? "",
    subscriptionId: initial?.subscriptionId ?? "",
    concept: initial?.concept ?? "",
    amount: initial ? String(initial.amount) : "",
    date: initial?.date ?? todayIso,
    periodStart: initial?.periodStart ?? todayIso,
    periodEnd: initial?.periodEnd ?? todayIso,
    status: (initial?.status ?? "pendiente") as PaymentStatus,
    reference: initial?.reference === "—" ? "" : initial?.reference ?? "",
    processorUrl: initial?.processorUrl ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setFormError("");
  };

  const customerSubs = subscriptions.filter((sub) => sub.customerId === form.customerId);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.customerId) next.customerId = "Selecciona un cliente.";
    if (!form.concept.trim()) next.concept = "Describe el concepto del cobro.";
    const amount = Number(form.amount);
    if (!form.amount.trim() || Number.isNaN(amount) || amount <= 0) {
      next.amount = "El monto debe ser mayor a cero.";
    }
    if (!form.date) next.date = "Indica la fecha del pago.";
    if (!form.periodStart) next.periodStart = "Indica el inicio del período.";
    if (!form.periodEnd) next.periodEnd = "Indica el fin del período.";
    if (form.periodStart && form.periodEnd && form.periodEnd < form.periodStart) {
      next.periodEnd = "El fin del período no puede ser anterior al inicio.";
    }
    if (form.processorUrl && !/^https?:\/\/\S+$/.test(form.processorUrl)) {
      next.processorUrl = "El enlace debe iniciar con http:// o https://";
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
    const base = {
      customerId: form.customerId,
      subscriptionId: form.subscriptionId || undefined,
      concept: form.concept.trim(),
      amount: Number(form.amount),
      currency: "USD" as const,
      date: form.date,
      periodStart: form.periodStart,
      periodEnd: form.periodEnd,
      status: form.status,
      reference: form.reference.trim() || "—",
      processorUrl: form.processorUrl.trim(),
    };

    if (initial) {
      onSubmit({ ...initial, ...base });
      return;
    }
    onSubmit({ id: slugId("pay"), ...base });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
        <i className="ri-shield-check-line mt-0.5" aria-hidden="true" />
        <span>Nunca se almacenan números de tarjeta ni datos bancarios. Solo referencia y enlace del procesador.</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Cliente" htmlFor="p-customer" required error={errors.customerId}>
          <SelectInput
            id="p-customer"
            name="customer_id"
            value={form.customerId}
            hasError={Boolean(errors.customerId)}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, customerId: event.target.value, subscriptionId: "" }));
              setErrors((prev) => ({ ...prev, customerId: "" }));
            }}
          >
            <option value="">Selecciona un cliente</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.company}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Suscripción asociada" htmlFor="p-subscription" hint="Opcional">
          <SelectInput
            id="p-subscription"
            name="subscription_id"
            value={form.subscriptionId}
            onChange={(event) => update("subscriptionId", event.target.value)}
          >
            <option value="">Sin suscripción</option>
            {customerSubs.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.planName}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Concepto" htmlFor="p-concept" required error={errors.concept} className="sm:col-span-2">
          <TextInput
            id="p-concept"
            name="concept"
            value={form.concept}
            hasError={Boolean(errors.concept)}
            placeholder="Ej. Plan Clínica Esencial — diciembre 2026"
            onChange={(event) => update("concept", event.target.value)}
          />
        </Field>

        <Field label="Monto (USD)" htmlFor="p-amount" required error={errors.amount}>
          <TextInput
            id="p-amount"
            name="amount"
            type="number"
            min="1"
            step="0.01"
            inputMode="decimal"
            value={form.amount}
            hasError={Boolean(errors.amount)}
            placeholder="480"
            onChange={(event) => update("amount", event.target.value)}
          />
        </Field>

        <Field label="Estado" htmlFor="p-status">
          <SelectInput
            id="p-status"
            name="status"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {paymentStatusMeta[status].label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Fecha del pago" htmlFor="p-date" required error={errors.date}>
          <TextInput
            id="p-date"
            name="date"
            type="date"
            value={form.date}
            hasError={Boolean(errors.date)}
            onChange={(event) => update("date", event.target.value)}
          />
        </Field>

        <Field label="Referencia del procesador" htmlFor="p-reference" hint="Ej. TRF-90411">
          <TextInput
            id="p-reference"
            name="reference"
            value={form.reference}
            placeholder="TRF-00000"
            onChange={(event) => update("reference", event.target.value)}
          />
        </Field>

        <Field label="Inicio del período" htmlFor="p-period-start" required error={errors.periodStart}>
          <TextInput
            id="p-period-start"
            name="period_start"
            type="date"
            value={form.periodStart}
            hasError={Boolean(errors.periodStart)}
            onChange={(event) => update("periodStart", event.target.value)}
          />
        </Field>

        <Field label="Fin del período" htmlFor="p-period-end" required error={errors.periodEnd}>
          <TextInput
            id="p-period-end"
            name="period_end"
            type="date"
            value={form.periodEnd}
            hasError={Boolean(errors.periodEnd)}
            onChange={(event) => update("periodEnd", event.target.value)}
          />
        </Field>

        <Field
          label="Enlace del procesador"
          htmlFor="p-url"
          hint="Opcional. Nunca datos de tarjeta."
          error={errors.processorUrl}
          className="sm:col-span-2"
        >
          <TextInput
            id="p-url"
            name="processor_url"
            type="url"
            value={form.processorUrl}
            hasError={Boolean(errors.processorUrl)}
            placeholder="https://…"
            onChange={(event) => update("processorUrl", event.target.value)}
          />
        </Field>
      </div>

      {formError && <FormError message={formError} />}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-check-line">
          {initial ? "Guardar cambios" : "Registrar pago"}
        </Button>
      </div>
    </form>
  );
}