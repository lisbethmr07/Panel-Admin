import { useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import Card, { CardHeader } from "@/components/base/Card";
import { Field, FormError, TextArea, TextInput } from "@/components/base/FormField";
import { slugId } from "@/lib/nexora/format";
import type { QuoteTemplate } from "@/lib/nexora/types";

interface QuoteTemplatePanelProps {
  template?: QuoteTemplate;
  canEdit: boolean;
  onSave: (template: QuoteTemplate) => void;
}

export default function QuoteTemplatePanel({ template, canEdit, onSave }: QuoteTemplatePanelProps) {
  const [form, setForm] = useState({
    name: template?.name ?? "Plantilla Nexora",
    companyName: template?.companyName ?? "Nexora Digital",
    companyTagline: template?.companyTagline ?? "Diseño y desarrollo de productos digitales",
    companyEmail: template?.companyEmail ?? "",
    companyPhone: template?.companyPhone ?? "",
    companyWebsite: template?.companyWebsite ?? "",
    companyAddress: template?.companyAddress ?? "",
    taxRate: String(template?.taxRate ?? 0),
    validityDays: String(template?.validityDays ?? 15),
    terms: template?.terms ?? "",
    footerNote: template?.footerNote ?? "",
  });
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormError("");
    setSaved(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.companyName.trim()) {
      setFormError("El nombre de la empresa es obligatorio.");
      return;
    }
    if (!form.name.trim()) {
      setFormError("Ponle un nombre a la plantilla.");
      return;
    }
    onSave({
      id: template?.id ?? slugId("tpl"),
      name: form.name.trim(),
      isDefault: true,
      companyName: form.companyName.trim(),
      companyTagline: form.companyTagline.trim(),
      companyTaxId: template?.companyTaxId ?? "",
      companyEmail: form.companyEmail.trim(),
      companyPhone: form.companyPhone.trim(),
      companyWebsite: form.companyWebsite.trim(),
      companyAddress: form.companyAddress.trim(),
      taxRate: Number(form.taxRate) || 0,
      validityDays: Number(form.validityDays) || 15,
      terms: form.terms.trim(),
      footerNote: form.footerNote.trim(),
    });
    setSaved(true);
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardHeader
          title="Plantilla del documento"
          subtitle="Define los datos de la empresa, condiciones y pie que llevará cada cotización."
        />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
            <i className="ri-information-line mt-0.5" aria-hidden="true" />
            <span>
              La plantilla se aplica a las cotizaciones nuevas. Las ya creadas conservan sus condiciones: puedes
              ajustarlas desde el formulario de cada cotización.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nombre de la plantilla" htmlFor="tpl-name" required>
              <TextInput
                id="tpl-name"
                name="template_name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
              />
            </Field>

            <Field label="Nombre de la empresa" htmlFor="tpl-company" required>
              <TextInput
                id="tpl-company"
                name="company_name"
                value={form.companyName}
                onChange={(event) => update("companyName", event.target.value)}
              />
            </Field>

            <Field label="Lema o descripción" htmlFor="tpl-tagline" className="sm:col-span-2">
              <TextInput
                id="tpl-tagline"
                name="company_tagline"
                value={form.companyTagline}
                onChange={(event) => update("companyTagline", event.target.value)}
              />
            </Field>

            <Field label="Correo" htmlFor="tpl-email">
              <TextInput
                id="tpl-email"
                name="company_email"
                type="email"
                value={form.companyEmail}
                placeholder="hola@nexoradigital.com"
                onChange={(event) => update("companyEmail", event.target.value)}
              />
            </Field>

            <Field label="Teléfono" htmlFor="tpl-phone">
              <TextInput
                id="tpl-phone"
                name="company_phone"
                value={form.companyPhone}
                placeholder="+502 5555 1234"
                onChange={(event) => update("companyPhone", event.target.value)}
              />
            </Field>

            <Field label="Sitio web" htmlFor="tpl-website">
              <TextInput
                id="tpl-website"
                name="company_website"
                value={form.companyWebsite}
                placeholder="nexoradigital.com"
                onChange={(event) => update("companyWebsite", event.target.value)}
              />
            </Field>

            <Field label="Dirección" htmlFor="tpl-address" className="sm:col-span-2">
              <TextInput
                id="tpl-address"
                name="company_address"
                value={form.companyAddress}
                placeholder="Zona 10, Ciudad de Guatemala"
                onChange={(event) => update("companyAddress", event.target.value)}
              />
            </Field>

            <Field label="Impuesto por defecto (%)" htmlFor="tpl-tax">
              <TextInput
                id="tpl-tax"
                name="tax_rate"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={form.taxRate}
                onChange={(event) => update("taxRate", event.target.value)}
              />
            </Field>

            <Field label="Vigencia por defecto (días)" htmlFor="tpl-validity">
              <TextInput
                id="tpl-validity"
                name="validity_days"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={form.validityDays}
                onChange={(event) => update("validityDays", event.target.value)}
              />
            </Field>

            <Field
              label="Condiciones"
              htmlFor="tpl-terms"
              className="sm:col-span-2"
              hint="Vigencia, forma de pago, ajustes incluidos. Máximo 1200 caracteres."
            >
              <TextArea
                id="tpl-terms"
                name="terms"
                value={form.terms}
                maxLength={1200}
                className="min-h-[120px]"
                placeholder="1. Vigencia de 15 días…"
                onChange={(event) => update("terms", event.target.value)}
              />
            </Field>

            <Field
              label="Pie del documento"
              htmlFor="tpl-footer"
              className="sm:col-span-2"
              hint="Mensaje de cierre o agradecimiento."
            >
              <TextArea
                id="tpl-footer"
                name="footer_note"
                value={form.footerNote}
                maxLength={300}
                className="min-h-[70px]"
                onChange={(event) => update("footerNote", event.target.value)}
              />
            </Field>
          </div>

          {formError && <FormError message={formError} />}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-foreground-400">
              {saved ? "Plantilla guardada." : "Los cambios se aplican al guardar."}
            </span>
            {canEdit ? (
              <Button type="submit" icon="ri-save-line">
                Guardar plantilla
              </Button>
            ) : (
              <span className="text-[11px] text-foreground-500">Solo lectura: tu rol no puede editar la plantilla.</span>
            )}
          </div>
        </form>
      </Card>

      <Card className="h-fit">
        <CardHeader title="Vista previa" subtitle="Así se verá el encabezado de tu cotización" />
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-primary-700">
            <span className="h-px w-3 bg-accent-500" aria-hidden="true" />
            {form.companyTagline || "Propuesta comercial"}
          </p>
          <p className="mt-1.5 font-heading text-base font-semibold text-foreground-950">
            {form.companyName || "Nexora Digital"}
          </p>
          <div className="mt-1 space-y-0.5 text-[10px] leading-relaxed text-foreground-500">
            {form.companyAddress && <p>{form.companyAddress}</p>}
            {form.companyEmail && <p>{form.companyEmail}</p>}
            {form.companyPhone && <p>{form.companyPhone}</p>}
          </div>

          <div className="mt-4 rounded-md bg-background-100 p-2.5">
            <div className="flex items-center justify-between text-[10px] text-foreground-500">
              <span>Cotización</span>
              <span className="font-medium text-foreground-900">COT-2026-000</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-foreground-500">
              <span>Vigencia</span>
              <span>{form.validityDays || 15} días</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-foreground-500">
              <span>Impuesto</span>
              <span>{form.taxRate || 0}%</span>
            </div>
          </div>

          {form.terms && (
            <div className="mt-3 border-t border-background-200 pt-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-foreground-400">
                Condiciones
              </p>
              <p className="mt-1 whitespace-pre-line text-[10px] leading-relaxed text-foreground-600">
                {form.terms}
              </p>
            </div>
          )}

          {form.footerNote && (
            <p className="mt-3 border-t border-dashed border-background-300 pt-2 text-[10px] leading-relaxed text-foreground-500">
              {form.footerNote}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}