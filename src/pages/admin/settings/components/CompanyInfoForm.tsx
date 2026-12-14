import { useEffect, useState, type FormEvent } from "react";
import Button from "@/components/base/Button";
import Card, { CardHeader } from "@/components/base/Card";
import { Field, FormError, TextInput } from "@/components/base/FormField";
import { slugId } from "@/lib/nexora/format";
import type { QuoteTemplate } from "@/lib/nexora/types";

interface CompanyInfoFormProps {
  template?: QuoteTemplate;
  canEdit: boolean;
  onSave: (template: QuoteTemplate) => void;
}

interface FormState {
  companyName: string;
  companyTagline: string;
  companyTaxId: string;
  companyEmail: string;
  companyPhone: string;
  companyWebsite: string;
  companyAddress: string;
}

function initialState(template?: QuoteTemplate): FormState {
  return {
    companyName: template?.companyName ?? "Nexora Digital",
    companyTagline: template?.companyTagline ?? "Diseño y desarrollo de productos digitales",
    companyTaxId: template?.companyTaxId ?? "",
    companyEmail: template?.companyEmail ?? "",
    companyPhone: template?.companyPhone ?? "",
    companyWebsite: template?.companyWebsite ?? "",
    companyAddress: template?.companyAddress ?? "",
  };
}

export default function CompanyInfoForm({ template, canEdit, onSave }: CompanyInfoFormProps) {
  const [form, setForm] = useState<FormState>(() => initialState(template));
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(initialState(template));
  }, [template]);

  const update = (key: keyof FormState, value: string) => {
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
    if (form.companyEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.companyEmail.trim())) {
      setFormError("Revisa el correo de contacto: no parece válido.");
      return;
    }

    onSave({
      id: template?.id ?? slugId("tpl"),
      name: template?.name ?? "Plantilla Nexora",
      isDefault: true,
      companyName: form.companyName.trim(),
      companyTagline: form.companyTagline.trim(),
      companyTaxId: form.companyTaxId.trim(),
      companyEmail: form.companyEmail.trim(),
      companyPhone: form.companyPhone.trim(),
      companyWebsite: form.companyWebsite.trim(),
      companyAddress: form.companyAddress.trim(),
      taxRate: template?.taxRate ?? 0,
      validityDays: template?.validityDays ?? 15,
      terms: template?.terms ?? "",
      footerNote: template?.footerNote ?? "",
    });
    setSaved(true);
  };

  return (
    <Card className="xl:col-span-2">
      <CardHeader
        title="Datos de la empresa"
        subtitle="Es la información que aparece en el encabezado de cotizaciones, comprobantes de pago y correos."
      />

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
          <i className="ri-information-line mt-0.5" aria-hidden="true" />
          <span>
            Al guardar, los documentos nuevos y los que ya emites (PDF de cotización, comprobantes y
            recordatorios) toman estos datos automáticamente.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nombre de la empresa" htmlFor="company-name" required>
            <TextInput
              id="company-name"
              name="company_name"
              value={form.companyName}
              placeholder="Nexora Digital"
              onChange={(event) => update("companyName", event.target.value)}
            />
          </Field>

          <Field label="NIT / identificación fiscal" htmlFor="company-tax-id" hint="Se muestra en documentos fiscales.">
            <TextInput
              id="company-tax-id"
              name="company_tax_id"
              value={form.companyTaxId}
              placeholder="1234567-8"
              onChange={(event) => update("companyTaxId", event.target.value)}
            />
          </Field>

          <Field label="Lema o descripción" htmlFor="company-tagline" className="sm:col-span-2">
            <TextInput
              id="company-tagline"
              name="company_tagline"
              value={form.companyTagline}
              placeholder="Diseño y desarrollo de productos digitales"
              onChange={(event) => update("companyTagline", event.target.value)}
            />
          </Field>

          <Field label="Correo de contacto" htmlFor="company-email">
            <TextInput
              id="company-email"
              name="company_email"
              type="email"
              value={form.companyEmail}
              placeholder="hola@nexoradigital.com"
              onChange={(event) => update("companyEmail", event.target.value)}
            />
          </Field>

          <Field label="Teléfono" htmlFor="company-phone">
            <TextInput
              id="company-phone"
              name="company_phone"
              type="tel"
              value={form.companyPhone}
              placeholder="+502 5555 1234"
              onChange={(event) => update("companyPhone", event.target.value)}
            />
          </Field>

          <Field label="Sitio web" htmlFor="company-website" hint="Sin http:// también funciona.">
            <TextInput
              id="company-website"
              name="company_website"
              value={form.companyWebsite}
              placeholder="nexoradigital.com"
              onChange={(event) => update("companyWebsite", event.target.value)}
            />
          </Field>

          <Field label="Dirección" htmlFor="company-address">
            <TextInput
              id="company-address"
              name="company_address"
              value={form.companyAddress}
              placeholder="Zona 10, Ciudad de Guatemala"
              onChange={(event) => update("companyAddress", event.target.value)}
            />
          </Field>
        </div>

        {formError && <FormError message={formError} />}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-background-200 pt-3">
          <span className="text-[11px] text-foreground-400">
            {saved ? "Datos guardados. Ya se usan en los documentos nuevos." : "Los cambios se aplican al guardar."}
          </span>
          {canEdit ? (
            <Button type="submit" icon="ri-save-line">
              Guardar datos
            </Button>
          ) : (
            <span className="text-[11px] text-foreground-500">
              Solo lectura: tu rol no puede editar los datos de la empresa.
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}