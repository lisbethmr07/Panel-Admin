import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextArea, TextInput } from "@/components/base/FormField";
import type {
  BillingCycle,
  Customer,
  Subscription,
  SubscriptionKind,
  SubscriptionStatus,
} from "@/lib/nexora/types";
import { addMonthsToIso, money, slugId } from "@/lib/nexora/format";
import { SUBSCRIPTION_STATUSES, billingCycleLabel, subscriptionKindLabel, subscriptionStatusMeta } from "@/lib/nexora/status";

interface SubscriptionFormProps {
  customers: Customer[];
  initial?: Subscription;
  author?: string;
  onCancel: () => void;
  onSubmit: (subscription: Subscription) => void;
}

const todayIso = new Date().toISOString().slice(0, 10);

export default function SubscriptionForm({
  customers,
  initial,
  author = "Equipo Nexora",
  onCancel,
  onSubmit,
}: SubscriptionFormProps) {
  const [form, setForm] = useState({
    customerId: initial?.customerId ?? customers[0]?.id ?? "",
    service: (initial?.service ?? "plataforma") as SubscriptionKind,
    planName: initial?.planName ?? "",
    seats: initial ? String(initial.seats) : "1",
    pricePerSeat: initial ? String(initial.pricePerSeat) : "",
    billingCycle: (initial?.billingCycle ?? "mensual") as BillingCycle,
    startDate: initial?.startDate ?? todayIso,
    nextRenewal: initial?.nextRenewal ?? addMonthsToIso(todayIso, 1),
    status: (initial?.status ?? "activa") as SubscriptionStatus,
    unitLabel: initial?.unitLabel ?? "usuarios",
    notes: initial?.notes ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const seatsNumber = Number(form.seats);
  const priceNumber = Number(form.pricePerSeat);
  const total =
    Number.isFinite(seatsNumber) && Number.isFinite(priceNumber) && seatsNumber > 0 && priceNumber > 0
      ? Math.round(seatsNumber * priceNumber * 100) / 100
      : 0;

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "billingCycle") {
        next.nextRenewal = addMonthsToIso(prev.startDate, value === "anual" ? 12 : 1);
      }
      if (key === "startDate" && value) {
        next.nextRenewal = addMonthsToIso(value, prev.billingCycle === "anual" ? 12 : 1);
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setFormError("");
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.customerId) next.customerId = "Selecciona un cliente.";
    if (!form.planName.trim()) next.planName = "Indica el nombre del plan.";
    const seats = Number(form.seats);
    if (!form.seats.trim() || Number.isNaN(seats) || !Number.isInteger(seats) || seats < 1) {
      next.seats = "Indica una cantidad entera de usuarios (1 o más).";
    }
    const price = Number(form.pricePerSeat);
    if (!form.pricePerSeat.trim() || Number.isNaN(price) || price <= 0) {
      next.pricePerSeat = "El costo por usuario debe ser mayor a cero.";
    }
    if (!form.startDate) next.startDate = "Indica la fecha de inicio.";
    if (!form.nextRenewal) next.nextRenewal = "Indica la próxima renovación.";
    if (form.startDate && form.nextRenewal && form.nextRenewal <= form.startDate) {
      next.nextRenewal = "La renovación debe ser posterior al inicio.";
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

    const seats = Number(form.seats);
    const pricePerSeat = Number(form.pricePerSeat);

    const base = {
      customerId: form.customerId,
      service: form.service,
      planName: form.planName.trim(),
      amount: Math.round(seats * pricePerSeat * 100) / 100,
      currency: "USD" as const,
      billingCycle: form.billingCycle,
      startDate: form.startDate,
      nextRenewal: form.nextRenewal,
      status: form.status,
      seats,
      pricePerSeat,
      includedUnits: seats,
      unitLabel: form.unitLabel.trim() || "usuarios",
      notes: form.notes.trim(),
    };

    if (initial) {
      onSubmit({
        ...initial,
        ...base,
        changes: [
          {
            id: slugId("sc"),
            date: todayIso,
            description: `Suscripción actualizada: ${seats} ${base.unitLabel} × ${money(pricePerSeat, true)} = ${money(base.amount, true)}.`,
            author,
          },
          ...initial.changes,
        ],
      });
      return;
    }

    onSubmit({
      id: slugId("sub"),
      ...base,
      changes: [
        {
          id: slugId("sc"),
          date: todayIso,
          description: `Suscripción creada: ${seats} ${base.unitLabel} × ${money(pricePerSeat, true)} = ${money(base.amount, true)}.`,
          author,
        },
      ],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Cliente" htmlFor="s-customer" required error={errors.customerId} className="sm:col-span-2">
          <SelectInput
            id="s-customer"
            name="customer_id"
            value={form.customerId}
            hasError={Boolean(errors.customerId)}
            onChange={(event) => update("customerId", event.target.value)}
          >
            <option value="">Selecciona un cliente</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.company}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Tipo de servicio" htmlFor="s-service">
          <SelectInput
            id="s-service"
            name="service"
            value={form.service}
            onChange={(event) => update("service", event.target.value)}
          >
            {(Object.keys(subscriptionKindLabel) as SubscriptionKind[]).map((key) => (
              <option key={key} value={key}>
                {subscriptionKindLabel[key]}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Nombre del plan" htmlFor="s-plan" required error={errors.planName}>
          <TextInput
            id="s-plan"
            name="plan_name"
            value={form.planName}
            hasError={Boolean(errors.planName)}
            placeholder="Ej. Plan Clínica Esencial"
            onChange={(event) => update("planName", event.target.value)}
          />
        </Field>

        <Field
          label="Usuarios de la cuenta"
          htmlFor="s-seats"
          required
          error={errors.seats}
          hint="Cantidad de cuentas o licencias que usa el cliente."
        >
          <TextInput
            id="s-seats"
            name="seats"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={form.seats}
            hasError={Boolean(errors.seats)}
            placeholder="12"
            onChange={(event) => update("seats", event.target.value)}
          />
        </Field>

        <Field
          label="Costo por usuario (USD)"
          htmlFor="s-price-seat"
          required
          error={errors.pricePerSeat}
          hint="Precio unitario de cada cuenta dentro del plan."
        >
          <TextInput
            id="s-price-seat"
            name="price_per_seat"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={form.pricePerSeat}
            hasError={Boolean(errors.pricePerSeat)}
            placeholder="40"
            onChange={(event) => update("pricePerSeat", event.target.value)}
          />
        </Field>

        <div className="sm:col-span-2 rounded-md border border-primary-200 bg-primary-50 px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.1em] text-primary-700">Total de la suscripción</p>
              <p className="mt-0.5 text-[11px] text-foreground-600">
                {seatsNumber > 0 ? seatsNumber : 0} usuario(s) × {money(priceNumber > 0 ? priceNumber : 0, true)} ·{" "}
                {billingCycleLabel[form.billingCycle].toLowerCase()}
              </p>
            </div>
            <p className="text-lg font-semibold text-foreground-950">{money(total, true)}</p>
          </div>
        </div>

        <Field
          label="Frecuencia"
          htmlFor="s-cycle"
          hint="Los planes anuales se normalizan entre 12 para el MRR."
        >
          <SelectInput
            id="s-cycle"
            name="billing_cycle"
            value={form.billingCycle}
            onChange={(event) => update("billingCycle", event.target.value)}
          >
            {(Object.keys(billingCycleLabel) as BillingCycle[]).map((key) => (
              <option key={key} value={key}>
                {billingCycleLabel[key]}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Estado" htmlFor="s-status">
          <SelectInput
            id="s-status"
            name="status"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            {SUBSCRIPTION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {subscriptionStatusMeta[status].label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Fecha de inicio" htmlFor="s-start" required error={errors.startDate}>
          <TextInput
            id="s-start"
            name="start_date"
            type="date"
            value={form.startDate}
            hasError={Boolean(errors.startDate)}
            onChange={(event) => update("startDate", event.target.value)}
          />
        </Field>

        <Field label="Próxima renovación" htmlFor="s-renewal" required error={errors.nextRenewal}>
          <TextInput
            id="s-renewal"
            name="next_renewal"
            type="date"
            value={form.nextRenewal}
            hasError={Boolean(errors.nextRenewal)}
            onChange={(event) => update("nextRenewal", event.target.value)}
          />
        </Field>

        <Field label="Unidad" htmlFor="s-unit-label" hint="Cómo se nombra cada cuenta en el plan.">
          <SelectInput
            id="s-unit-label"
            name="unit_label"
            value={form.unitLabel}
            onChange={(event) => update("unitLabel", event.target.value)}
          >
            <option value="usuarios">Usuarios</option>
            <option value="sucursales">Sucursales</option>
            <option value="empresa">Empresa</option>
            <option value="institución">Institución</option>
          </SelectInput>
        </Field>

        <Field label="Notas" htmlFor="s-notes" className="sm:col-span-2">
          <TextArea
            id="s-notes"
            name="notes"
            maxLength={500}
            value={form.notes}
            placeholder="Condiciones, acuerdos de pago o alcance del servicio."
            onChange={(event) => update("notes", event.target.value)}
          />
        </Field>
      </div>

      {formError && <FormError message={formError} />}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-check-line">
          {initial ? "Guardar cambios" : "Guardar suscripción"}
        </Button>
      </div>
    </form>
  );
}