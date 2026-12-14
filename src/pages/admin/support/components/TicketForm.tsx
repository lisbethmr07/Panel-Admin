import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextArea, TextInput } from "@/components/base/FormField";
import type {
  Customer,
  SupportChannel,
  SupportCoverage,
  SupportPriority,
  SupportStatus,
  SupportTicket,
} from "@/lib/nexora/types";
import { slugId } from "@/lib/nexora/format";
import {
  SUPPORT_COVERAGES,
  TICKET_CHANNELS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  ticketChannelLabel,
  ticketCoverageMeta,
  ticketPriorityMeta,
  ticketStatusMeta,
} from "@/lib/nexora/status";
import { SUPPORT_ASSIGNEES, today } from "./ticketFormConstants";

interface TicketFormProps {
  customers: Customer[];
  nextCode: string;
  defaultAssignee: string;
  initial?: SupportTicket;
  onCancel: () => void;
  onSubmit: (ticket: SupportTicket) => void;
}

export default function TicketForm({
  customers,
  nextCode,
  defaultAssignee,
  initial,
  onCancel,
  onSubmit,
}: TicketFormProps) {
  const [form, setForm] = useState({
    subject: initial?.subject ?? "",
    customerId: initial?.customerId ?? "",
    status: (initial?.status ?? "abierto") as SupportStatus,
    priority: (initial?.priority ?? "media") as SupportPriority,
    channel: (initial?.channel ?? "correo") as SupportChannel,
    assignee: initial?.assignee ?? defaultAssignee,
    openedAt: initial?.openedAt ?? today(),
    dueDate: initial?.dueDate ?? "",
    description: initial?.description ?? "",
    resolution: initial?.resolution ?? "",
    coverage: (initial?.coverage ?? "incluido") as SupportCoverage,
    coverageAmount: initial?.coverageAmount ? String(initial.coverageAmount) : "",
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
    if (!form.subject.trim()) next.subject = "Escribe el asunto del ticket.";
    if (!form.customerId) next.customerId = "Selecciona el cliente que reporta.";
    if (!form.description.trim()) next.description = "Describe la solicitud del cliente.";
    if (!form.openedAt) next.openedAt = "Indica la fecha de apertura.";
    if (form.dueDate && form.dueDate < form.openedAt) {
      next.dueDate = "La fecha compromiso no puede ser anterior a la apertura.";
    }
    if (form.coverage === "puntual") {
      const value = Number(form.coverageAmount);
      if (!form.coverageAmount.trim() || !Number.isFinite(value) || value <= 0) {
        next.coverageAmount = "Indica el monto a cobrar por el soporte puntual.";
      }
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
      subject: form.subject.trim(),
      customerId: form.customerId,
      status: form.status,
      priority: form.priority,
      channel: form.channel,
      assignee: form.assignee,
      openedAt: form.openedAt,
      dueDate: form.dueDate,
      description: form.description.trim(),
      resolution: form.resolution.trim(),
      updatedAt: today(),
      coverage: form.coverage,
      coverageAmount: form.coverage === "puntual" ? Number(form.coverageAmount || 0) : 0,
    };

    if (initial) {
      onSubmit({ ...initial, ...base });
      return;
    }
    onSubmit({ id: slugId("tk"), code: nextCode, ...base });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
        <i className="ri-customer-service-2-line mt-0.5" aria-hidden="true" />
        <span>
          Registra la solicitud tal como llega. El folio se asigna automáticamente y el historial queda en este
          navegador.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Asunto" htmlFor="tk-subject" required error={errors.subject} className="sm:col-span-2">
          <TextInput
            id="tk-subject"
            name="subject"
            value={form.subject}
            hasError={Boolean(errors.subject)}
            placeholder="Ej. No llegan los recordatorios de cita"
            onChange={(event) => update("subject", event.target.value)}
          />
        </Field>

        <Field label="Cliente" htmlFor="tk-customer" required error={errors.customerId}>
          <SelectInput
            id="tk-customer"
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

        <Field label="Responsable" htmlFor="tk-assignee">
          <SelectInput
            id="tk-assignee"
            name="assignee"
            value={form.assignee}
            onChange={(event) => update("assignee", event.target.value)}
          >
            {SUPPORT_ASSIGNEES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Prioridad" htmlFor="tk-priority">
          <SelectInput
            id="tk-priority"
            name="priority"
            value={form.priority}
            onChange={(event) => update("priority", event.target.value)}
          >
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {ticketPriorityMeta[priority].label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Estado" htmlFor="tk-status">
          <SelectInput
            id="tk-status"
            name="status"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            {TICKET_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ticketStatusMeta[status].label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field label="Canal de entrada" htmlFor="tk-channel">
          <SelectInput
            id="tk-channel"
            name="channel"
            value={form.channel}
            onChange={(event) => update("channel", event.target.value)}
          >
            {TICKET_CHANNELS.map((channel) => (
              <option key={channel} value={channel}>
                {ticketChannelLabel[channel]}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field
          label="Cobertura del soporte"
          htmlFor="tk-coverage"
          hint="Define si el cliente ya paga soporte o si es un cobro único."
        >
          <SelectInput
            id="tk-coverage"
            name="coverage"
            value={form.coverage}
            onChange={(event) => update("coverage", event.target.value)}
          >
            {SUPPORT_COVERAGES.map((coverage) => (
              <option key={coverage} value={coverage}>
                {ticketCoverageMeta[coverage].label}
              </option>
            ))}
          </SelectInput>
        </Field>

        {form.coverage === "puntual" ? (
          <Field
            label="Monto a cobrar (USD)"
            htmlFor="tk-coverage-amount"
            required
            error={errors.coverageAmount}
            hint="Se genera un pago pendiente en la sección Pagos."
          >
            <TextInput
              id="tk-coverage-amount"
              name="coverage_amount"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.coverageAmount}
              hasError={Boolean(errors.coverageAmount)}
              placeholder="Ej. 350"
              onChange={(event) => update("coverageAmount", event.target.value)}
            />
          </Field>
        ) : (
          <Field label="Cobertura" htmlFor="tk-coverage-note">
            <div
              id="tk-coverage-note"
              className="flex items-center gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900"
            >
              <i className="ri-shield-check-line" aria-hidden="true" />
              Sin cargo adicional: el cliente ya paga su plan de soporte.
            </div>
          </Field>
        )}

        <Field label="Fecha de apertura" htmlFor="tk-opened" required error={errors.openedAt}>
          <TextInput
            id="tk-opened"
            name="opened_at"
            type="date"
            value={form.openedAt}
            hasError={Boolean(errors.openedAt)}
            onChange={(event) => update("openedAt", event.target.value)}
          />
        </Field>

        <Field
          label="Compromiso de respuesta"
          htmlFor="tk-due"
          hint="Opcional. Se marca en rojo si vence."
          error={errors.dueDate}
        >
          <TextInput
            id="tk-due"
            name="due_date"
            type="date"
            value={form.dueDate}
            hasError={Boolean(errors.dueDate)}
            onChange={(event) => update("dueDate", event.target.value)}
          />
        </Field>

        <Field
          label="Descripción de la solicitud"
          htmlFor="tk-description"
          required
          error={errors.description}
          className="sm:col-span-2"
        >
          <TextArea
            id="tk-description"
            name="description"
            maxLength={500}
            value={form.description}
            hasError={Boolean(errors.description)}
            placeholder="Qué reporta el cliente, desde cuándo y con qué impacto."
            onChange={(event) => update("description", event.target.value)}
          />
        </Field>

        <Field
          label="Nota de resolución"
          htmlFor="tk-resolution"
          hint="Opcional. Úsala cuando el ticket se resuelva."
          className="sm:col-span-2"
        >
          <TextArea
            id="tk-resolution"
            name="resolution"
            maxLength={500}
            value={form.resolution}
            placeholder="Qué se hizo y cómo se validó con el cliente."
            onChange={(event) => update("resolution", event.target.value)}
          />
        </Field>
      </div>

      {formError && <FormError message={formError} />}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-check-line">
          {initial ? "Guardar cambios" : "Registrar ticket"}
        </Button>
      </div>
    </form>
  );
}