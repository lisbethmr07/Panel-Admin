import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextArea, TextInput } from "@/components/base/FormField";
import type { Customer, Project, ProjectModel, ProjectStatus } from "@/lib/nexora/types";
import { slugId } from "@/lib/nexora/format";
import { PROJECT_STATUSES, projectModelLabel, projectStatusMeta } from "@/lib/nexora/status";

interface ProjectFormProps {
  customers: Customer[];
  initial?: Project;
  onCancel: () => void;
  onSubmit: (project: Project) => void;
}

const todayIso = new Date().toISOString().slice(0, 10);

export default function ProjectForm({ customers, initial, onCancel, onSubmit }: ProjectFormProps) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    customerId: initial?.customerId ?? customers[0]?.id ?? "",
    model: (initial?.model ?? "jose_lisbeth") as ProjectModel,
    status: (initial?.status ?? "planificado") as ProjectStatus,
    contractAmount: initial ? String(initial.contractAmount) : "",
    startDate: initial?.startDate ?? todayIso,
    dueDate: initial?.dueDate ?? todayIso,
    externalDeveloper: initial?.externalDeveloper ?? "",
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
    if (!form.name.trim()) next.name = "Indica el nombre del proyecto.";
    if (!form.customerId) next.customerId = "Selecciona un cliente.";
    const amount = Number(form.contractAmount);
    if (!form.contractAmount.trim() || Number.isNaN(amount) || amount <= 0) {
      next.contractAmount = "El monto del contrato debe ser mayor a cero.";
    }
    if (!form.startDate) next.startDate = "Indica la fecha de inicio.";
    if (!form.dueDate) next.dueDate = "Indica la fecha de entrega.";
    if (form.startDate && form.dueDate && form.dueDate < form.startDate) {
      next.dueDate = "La entrega no puede ser anterior al inicio.";
    }
    if (form.model === "externo" && !form.externalDeveloper.trim()) {
      next.externalDeveloper = "Indica el nombre del desarrollador externo.";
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
      name: form.name.trim(),
      customerId: form.customerId,
      model: form.model,
      status: form.status,
      contractAmount: Number(form.contractAmount),
      currency: "USD" as const,
      startDate: form.startDate,
      dueDate: form.dueDate,
      externalDeveloper: form.model === "externo" ? form.externalDeveloper.trim() : "",
      notes: form.notes.trim(),
    };

    if (initial) {
      onSubmit({
        ...initial,
        ...base,
        deliveredAt:
          form.status === "completado" ? initial.deliveredAt ?? form.dueDate : initial.deliveredAt,
      });
      return;
    }

    onSubmit({
      id: slugId("proj"),
      ...base,
      expenses: [],
      tasks: [],
      documents: [],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nombre del proyecto" htmlFor="pr-name" required error={errors.name} className="sm:col-span-2">
          <TextInput
            id="pr-name"
            name="name"
            value={form.name}
            hasError={Boolean(errors.name)}
            placeholder="Ej. Portal de pacientes"
            onChange={(event) => update("name", event.target.value)}
          />
        </Field>

        <Field label="Cliente" htmlFor="pr-customer" required error={errors.customerId}>
          <SelectInput
            id="pr-customer"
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

        <Field label="Modelo de reparto" htmlFor="pr-model">
          <SelectInput
            id="pr-model"
            name="model"
            value={form.model}
            onChange={(event) => update("model", event.target.value)}
          >
            {(Object.keys(projectModelLabel) as ProjectModel[]).map((key) => (
              <option key={key} value={key}>
                {projectModelLabel[key]}
              </option>
            ))}
          </SelectInput>
        </Field>

        {form.model === "externo" && (
          <Field
            label="Desarrollador externo"
            htmlFor="pr-dev"
            required
            error={errors.externalDeveloper}
            hint="Recibe el 25% del neto al entregar."
            className="sm:col-span-2"
          >
            <TextInput
              id="pr-dev"
              name="external_developer"
              value={form.externalDeveloper}
              hasError={Boolean(errors.externalDeveloper)}
              placeholder="Nombre del desarrollador"
              onChange={(event) => update("externalDeveloper", event.target.value)}
            />
          </Field>
        )}

        <Field label="Monto del contrato (USD)" htmlFor="pr-amount" required error={errors.contractAmount}>
          <TextInput
            id="pr-amount"
            name="contract_amount"
            type="number"
            min="1"
            step="0.01"
            inputMode="decimal"
            value={form.contractAmount}
            hasError={Boolean(errors.contractAmount)}
            placeholder="12000"
            onChange={(event) => update("contractAmount", event.target.value)}
          />
        </Field>

        <Field label="Estado" htmlFor="pr-status">
          <SelectInput
            id="pr-status"
            name="status"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {projectStatusMeta[status].label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Fecha de inicio" htmlFor="pr-start" required error={errors.startDate}>
          <TextInput
            id="pr-start"
            name="start_date"
            type="date"
            value={form.startDate}
            hasError={Boolean(errors.startDate)}
            onChange={(event) => update("startDate", event.target.value)}
          />
        </Field>

        <Field label="Fecha de entrega" htmlFor="pr-due" required error={errors.dueDate}>
          <TextInput
            id="pr-due"
            name="due_date"
            type="date"
            value={form.dueDate}
            hasError={Boolean(errors.dueDate)}
            onChange={(event) => update("dueDate", event.target.value)}
          />
        </Field>

        <Field label="Notas" htmlFor="pr-notes" className="sm:col-span-2">
          <TextArea
            id="pr-notes"
            name="notes"
            maxLength={500}
            value={form.notes}
            placeholder="Alcance, condiciones de pago o acuerdos con el cliente."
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
          {initial ? "Guardar cambios" : "Guardar proyecto"}
        </Button>
      </div>
    </form>
  );
}