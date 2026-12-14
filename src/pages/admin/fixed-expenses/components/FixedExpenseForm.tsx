import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextArea, TextInput } from "@/components/base/FormField";
import type { BillingCycle, FixedExpense, FixedExpenseStatus, Project } from "@/lib/nexora/types";
import { slugId } from "@/lib/nexora/format";
import {
  FIXED_EXPENSE_CATEGORIES,
  FIXED_EXPENSE_STATUSES,
  fixedExpenseCategoryLabel,
  fixedExpenseStatusMeta,
} from "@/lib/nexora/status";

interface FixedExpenseFormProps {
  projects: Project[];
  initial?: FixedExpense;
  onCancel: () => void;
  onSubmit: (expense: FixedExpense) => void;
}

const todayIso = "2026-12-12";

export default function FixedExpenseForm({ projects, initial, onCancel, onSubmit }: FixedExpenseFormProps) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    category: initial?.category ?? "diseno",
    amount: initial ? String(initial.amount) : "",
    billingCycle: (initial?.billingCycle ?? "mensual") as BillingCycle,
    renewalDate: initial?.renewalDate || todayIso,
    status: (initial?.status ?? "activa") as FixedExpenseStatus,
    paymentMethod: initial?.paymentMethod ?? "",
    projectId: initial?.projectId ?? "",
    notes: initial?.notes ?? "",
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
    if (!form.name.trim()) next.name = "Escribe el nombre de la herramienta.";
    const amount = Number(form.amount);
    if (!form.amount.trim() || Number.isNaN(amount) || amount <= 0) {
      next.amount = "El costo debe ser mayor a cero.";
    }
    if (!form.renewalDate) next.renewalDate = "Indica la fecha del próximo cobro.";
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
      name: form.name.trim(),
      category: form.category,
      amount: Number(form.amount),
      currency: "USD" as const,
      billingCycle: form.billingCycle,
      renewalDate: form.renewalDate,
      status: form.status,
      paymentMethod: form.paymentMethod.trim(),
      projectId: form.projectId || undefined,
      notes: form.notes.trim(),
    };

    if (initial) {
      onSubmit({ ...initial, ...base });
      return;
    }
    onSubmit({ id: slugId("fx"), ...base });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
        <i className="ri-information-line mt-0.5" aria-hidden="true" />
        <span>
          Los gastos fijos son las herramientas y servicios que Nexora paga cada ciclo para operar los proyectos.
          No se descuentan del monto de un proyecto: se registran como costo operativo del negocio.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Herramienta"
          htmlFor="fx-name"
          required
          error={errors.name}
          className="sm:col-span-2"
        >
          <TextInput
            id="fx-name"
            name="name"
            value={form.name}
            hasError={Boolean(errors.name)}
            placeholder="Ej. Adobe Creative Cloud"
            onChange={(event) => update("name", event.target.value)}
          />
        </Field>

        <Field label="Categoría" htmlFor="fx-category">
          <SelectInput
            id="fx-category"
            name="category"
            value={form.category}
            onChange={(event) => update("category", event.target.value)}
          >
            {FIXED_EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {fixedExpenseCategoryLabel[category]}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Estado" htmlFor="fx-status">
          <SelectInput
            id="fx-status"
            name="status"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            {FIXED_EXPENSE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {fixedExpenseStatusMeta[status].label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Costo (USD)" htmlFor="fx-amount" required error={errors.amount}>
          <TextInput
            id="fx-amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={form.amount}
            hasError={Boolean(errors.amount)}
            placeholder="59.99"
            onChange={(event) => update("amount", event.target.value)}
          />
        </Field>

        <Field label="Ciclo de cobro" htmlFor="fx-cycle">
          <SelectInput
            id="fx-cycle"
            name="billing_cycle"
            value={form.billingCycle}
            onChange={(event) => update("billingCycle", event.target.value)}
          >
            <option value="mensual">Mensual</option>
            <option value="anual">Anual</option>
          </SelectInput>
        </Field>

        <Field label="Próximo cobro" htmlFor="fx-renewal" required error={errors.renewalDate}>
          <TextInput
            id="fx-renewal"
            name="renewal_date"
            type="date"
            value={form.renewalDate}
            hasError={Boolean(errors.renewalDate)}
            onChange={(event) => update("renewalDate", event.target.value)}
          />
        </Field>

        <Field label="Método de pago" htmlFor="fx-method" hint="Ej. Tarjeta corporativa, transferencia">
          <TextInput
            id="fx-method"
            name="payment_method"
            value={form.paymentMethod}
            placeholder="Tarjeta corporativa"
            onChange={(event) => update("paymentMethod", event.target.value)}
          />
        </Field>

        <Field
          label="Proyecto relacionado"
          htmlFor="fx-project"
          hint="Opcional. Útil si la herramienta se usa en un proyecto concreto."
          className="sm:col-span-2"
        >
          <SelectInput
            id="fx-project"
            name="project_id"
            value={form.projectId}
            onChange={(event) => update("projectId", event.target.value)}
          >
            <option value="">Herramienta general del negocio</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Notas" htmlFor="fx-notes" className="sm:col-span-2" hint="Máximo 500 caracteres.">
          <TextArea
            id="fx-notes"
            name="notes"
            value={form.notes}
            maxLength={500}
            placeholder="Para qué se usa, a quién se factura o condiciones del plan…"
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
          {initial ? "Guardar cambios" : "Registrar herramienta"}
        </Button>
      </div>
    </form>
  );
}