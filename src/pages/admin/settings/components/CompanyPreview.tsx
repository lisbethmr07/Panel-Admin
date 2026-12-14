import Card, { CardHeader } from "@/components/base/Card";
import type { QuoteTemplate } from "@/lib/nexora/types";

interface CompanyPreviewProps {
  template?: QuoteTemplate;
}

const USES = [
  { icon: "ri-file-list-3-line", label: "PDF de cada cotización" },
  { icon: "ri-receipt-line", label: "Comprobante de pago" },
  { icon: "ri-mail-send-line", label: "Correo para compartir propuestas" },
  { icon: "ri-whatsapp-line", label: "Recordatorios por WhatsApp" },
];

export default function CompanyPreview({ template }: CompanyPreviewProps) {
  const lines = [template?.companyAddress, template?.companyTaxId ? `NIT ${template.companyTaxId}` : "", template?.companyWebsite]
    .filter(Boolean);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Vista previa" subtitle="Así se ve el encabezado en tus documentos" />
        <div className="rounded-lg border border-background-200 bg-background-100 p-4">
          <p className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-primary-700">
            <span className="h-px w-3 bg-accent-500" aria-hidden="true" />
            {template?.companyTagline || "Propuesta comercial"}
          </p>
          <p className="mt-1.5 font-heading text-base font-semibold text-foreground-950">
            {template?.companyName || "Nexora Digital"}
          </p>
          {lines.length > 0 && (
            <div className="mt-1 space-y-0.5 text-[10px] leading-relaxed text-foreground-500">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
          <div className="mt-3 space-y-0.5 border-t border-background-200 pt-2 text-[10px] leading-relaxed text-foreground-500">
            {template?.companyEmail && <p>{template.companyEmail}</p>}
            {template?.companyPhone && <p>{template.companyPhone}</p>}
            {!template?.companyEmail && !template?.companyPhone && (
              <p className="text-foreground-400">Sin correo ni teléfono configurados.</p>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Dónde se usa" />
        <ul className="space-y-2.5">
          {USES.map((item) => (
            <li key={item.label} className="flex items-start gap-2.5 text-[12px] text-foreground-700">
              <span className="mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-100 text-accent-900">
                <i className={`${item.icon} text-[12px]`} aria-hidden="true" />
              </span>
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}