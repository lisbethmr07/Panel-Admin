import { useMemo, useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextArea, TextInput } from "@/components/base/FormField";
import { computeQuoteTotals } from "@/lib/nexora/calc";
import { isoDate, money, parseDate, slugId } from "@/lib/nexora/format";
import type { Customer, Quote, QuoteItem, QuoteTemplate } from "@/lib/nexora/types";

interface QuoteFormProps {
  customers: Customer[];
  templates: QuoteTemplate[];
  suggestedCode: string;
  defaultCustomerId?: string;
  initial?: Quote;
  onCancel: () => void;
  onSubmit: (quote: Quote) => void;
}

const todayIso = "2026-12-12";

function addDays(value: string, days: number): string {
  const date = parseDate(value || todayIso);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

function emptyItem(): QuoteItem {
  return { id: slugId("it"), description: "", quantity: 1, unitPrice: 0 };
}

export default function QuoteForm({
  customers,
  templates,
  suggestedCode,
  defaultCustomerId,
  initial,
  onCancel,
  onSubmit,
}: QuoteFormProps) {
  const defaultTemplate = templates.find((item) => item.isDefault) ?? templates[0];
  const [templateId, setTemplateId] = useState(initial?.templateId ?? defaultTemplate?.id ?? "");
  const [form, setForm] = useState({
    customerId: initial?.customerId ?? defaultCustomerId ?? customers[0]?.id ?? "",
    title: initial?.title ?? "",
    quoteDate: initial?.quoteDate || todayIso,
    validUntil: initial?.validUntil || addDays(todayIso, defaultTemplate?.validityDays ?? 15),
    taxRate: initial ? String(initial.taxRate) : String(defaultTemplate?.taxRate ?? 0),
    discount: initial ? String(initial.discount) : "0",
    notes: initial?.notes ?? "",
    terms: initial?.terms ?? defaultTemplate?.terms ?? "",
  });
  const [items, setItems] = useState<QuoteItem[]>(
    initial && initial.items.length > 0 ? initial.items : [emptyItem()],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const template = templates.find((item) => item.id === templateId) ?? defaultTemplate;

  const totals = useMemo(
    () =>
      computeQuoteTotals({
        items,
        discount: Number(form.discount) || 0,
        taxRate: Number(form.taxRate) || 0,
      }),
    [items, form.discount, form.taxRate],
  );

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setFormError("");
  };

  const updateItem = (id: string, patch: Partial<QuoteItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    setErrors((prev) => ({ ...prev, items: "" }));
    setFormError("");
  };

  const applyTemplate = () => {
    if (!template) return;
    setForm((prev) => ({
      ...prev,
      taxRate: String(template.taxRate),
      terms: template.terms,
      validUntil: addDays(prev.quoteDate || todayIso, template.validityDays),
    }));
    setFormError("");
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.customerId) next.customerId = "Selecciona el cliente de la cotización.";
    if (!form.title.trim()) next.title = "Escribe el título de la propuesta.";
    if (!form.quoteDate) next.quoteDate = "Indica la fecha de emisión.";
    if (!form.validUntil) next.validUntil = "Indica la fecha de vigencia.";
    if (form.quoteDate && form.validUntil && form.validUntil < form.quoteDate) {
      next.validUntil = "La vigencia no puede ser anterior a la emisión.";
    }
    const validItems = items.filter((item) => item.description.trim() && item.quantity > 0);
    if (validItems.length === 0) next.items = "Agrega al menos un concepto con descripción y cantidad.";
    if (items.some((item) => item.unitPrice < 0)) next.items = "Los precios no pueden ser negativos.";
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

    const base: Omit<Quote, "id" | "code"> = {
      customerId: form.customerId,
      title: form.title.trim(),
      quoteDate: form.quoteDate,
      validUntil: form.validUntil,
      currency: "USD",
      status: initial?.status ?? "borrador",
      taxRate: Number(form.taxRate) || 0,
      discount: Number(form.discount) || 0,
      items: items.filter((item) => item.description.trim()),
      notes: form.notes.trim(),
      terms: form.terms.trim(),
      templateId: templateId || undefined,
      paymentId: initial?.paymentId,
    };

    if (initial) {
      onSubmit({ ...initial, ...base });
      return;
    }
    onSubmit({ id: slugId("cot"), code: suggestedCode, ...base });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {template && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2 text-[11px] text-secondary-900">
            <i className="ri-layout-top-line" aria-hidden="true" />
            <span className="truncate">
              Plantilla: <strong className="font-semibold">{template.name}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={applyTemplate}
            className="cursor-pointer whitespace-nowrap rounded-md border border-secondary-300 px-2.5 py-1 text-[11px] font-medium text-secondary-900 hover:bg-secondary-100"
          >
            Aplicar plantilla
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Cliente" htmlFor="q-customer" required error={errors.customerId}>
          <SelectInput
            id="q-customer"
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

        <Field label="Folio" htmlFor="q-code" hint="Se asigna automáticamente">
          <TextInput id="q-code" name="code" value={initial?.code ?? suggestedCode} readOnly disabled />
        </Field>

        <Field
          label="Título de la propuesta"
          htmlFor="q-title"
          required
          error={errors.title}
          className="sm:col-span-2"
        >
          <TextInput
            id="q-title"
            name="title"
            value={form.title}
            hasError={Boolean(errors.title)}
            placeholder="Ej. Rediseño de sitio web y portal de citas"
            onChange={(event) => update("title", event.target.value)}
          />
        </Field>

        <Field label="Fecha de emisión" htmlFor="q-date" required error={errors.quoteDate}>
          <TextInput
            id="q-date"
            name="quote_date"
            type="date"
            value={form.quoteDate}
            hasError={Boolean(errors.quoteDate)}
            onChange={(event) => update("quoteDate", event.target.value)}
          />
        </Field>

        <Field label="Vigente hasta" htmlFor="q-valid" required error={errors.validUntil}>
          <TextInput
            id="q-valid"
            name="valid_until"
            type="date"
            value={form.validUntil}
            hasError={Boolean(errors.validUntil)}
            onChange={(event) => update("validUntil", event.target.value)}
          />
        </Field>
      </div>

      <div className="rounded-lg border border-background-200">
        <div className="flex items-center justify-between border-b border-background-200 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
            Conceptos
          </p>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, emptyItem()])}
            className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-background-300 px-2.5 py-1 text-[11px] font-medium text-foreground-700 hover:border-primary-300 hover:text-primary-800"
          >
            <i className="ri-add-line" aria-hidden="true" />
            Agregar concepto
          </button>
        </div>

        <div className="space-y-2 p-3">
          {items.map((item, index) => (
            <div key={item.id} className="grid grid-cols-12 items-start gap-2">
              <div className="col-span-12 sm:col-span-6">
                <TextInput
                  aria-label={`Descripción del concepto ${index + 1}`}
                  name={`item_description_${index}`}
                  value={item.description}
                  placeholder="Descripción del servicio o entregable"
                  onChange={(event) => updateItem(item.id, { description: event.target.value })}
                />
              </div>
              <div className="col-span-3 sm:col-span-2">
                <TextInput
                  aria-label={`Cantidad del concepto ${index + 1}`}
                  name={`item_quantity_${index}`}
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={String(item.quantity)}
                  onChange={(event) => updateItem(item.id, { quantity: Number(event.target.value) || 0 })}
                />
              </div>
              <div className="col-span-6 sm:col-span-3">
                <TextInput
                  aria-label={`Precio unitario del concepto ${index + 1}`}
                  name={`item_price_${index}`}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={String(item.unitPrice)}
                  onChange={(event) => updateItem(item.id, { unitPrice: Number(event.target.value) || 0 })}
                />
              </div>
              <div className="col-span-3 flex items-center justify-end sm:col-span-1">
                <button
                  type="button"
                  aria-label={`Quitar concepto ${index + 1}`}
                  title="Quitar concepto"
                  onClick={() => setItems((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== item.id) : [emptyItem()]))}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-foreground-400 hover:bg-primary-100 hover:text-primary-800"
                >
                  <i className="ri-delete-bin-line text-[15px]" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
          {errors.items && (
            <p className="flex items-center gap-1 text-[11px] text-primary-700">
              <i className="ri-error-warning-line" aria-hidden="true" />
              {errors.items}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-background-200 bg-background-100 p-3 sm:grid-cols-3">
          <Field label="Impuesto (%)" htmlFor="q-tax">
            <TextInput
              id="q-tax"
              name="tax_rate"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.taxRate}
              onChange={(event) => update("taxRate", event.target.value)}
            />
          </Field>
          <Field label="Descuento (USD)" htmlFor="q-discount">
            <TextInput
              id="q-discount"
              name="discount"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.discount}
              onChange={(event) => update("discount", event.target.value)}
            />
          </Field>
          <div className="flex flex-col justify-end">
            <p className="text-[10px] uppercase tracking-[0.1em] text-foreground-400">Total estimado</p>
            <p className="font-heading text-xl font-semibold text-foreground-950">{money(totals.total, true)}</p>
            <p className="text-[10px] text-foreground-400">
              Subtotal {money(totals.subtotal, true)} · Impuesto {money(totals.tax, true)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <Field label="Notas para el cliente" htmlFor="q-notes" hint="Máximo 500 caracteres.">
          <TextArea
            id="q-notes"
            name="notes"
            value={form.notes}
            maxLength={500}
            placeholder="Alcance, supuestos o aclaraciones relevantes de la propuesta…"
            onChange={(event) => update("notes", event.target.value)}
          />
        </Field>
        <Field
          label="Condiciones de la plantilla"
          htmlFor="q-terms"
          hint="Se toma de tu plantilla; puedes ajustarla para esta cotización."
        >
          <TextArea
            id="q-terms"
            name="terms"
            value={form.terms}
            maxLength={1200}
            className="min-h-[120px]"
            placeholder="Vigencia, forma de pago y ajustes incluidos…"
            onChange={(event) => update("terms", event.target.value)}
          />
        </Field>
      </div>

      {formError && <FormError message={formError} />}

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" icon="ri-check-line">
          {initial ? "Guardar cambios" : "Crear cotización"}
        </Button>
      </div>
    </form>
  );
}