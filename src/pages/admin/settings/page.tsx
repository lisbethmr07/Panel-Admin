import { Link } from "react-router-dom";
import PageHeader from "@/components/base/PageHeader";
import CompanyInfoForm from "@/pages/admin/settings/components/CompanyInfoForm";
import CompanyPreview from "@/pages/admin/settings/components/CompanyPreview";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";

export default function CompanySettingsPage() {
  const { data, saveQuoteTemplate } = useNexora();
  const session = loadSession();
  const canEdit = canManage(session, "configuracion");

  const template =
    data.quoteTemplates.find((item) => item.isDefault) ?? data.quoteTemplates[0] ?? undefined;

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Configuración"
        title="Mi empresa"
        description="Actualiza el nombre, NIT y datos de contacto de Nexora. Todo lo que guardes aquí aparece en tus cotizaciones, comprobantes y correos."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <CompanyInfoForm template={template} canEdit={canEdit} onSave={saveQuoteTemplate} />
        <CompanyPreview template={template} />
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-lg border border-background-200 bg-background-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-[12px] leading-relaxed text-foreground-600">
          <span className="mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary-100 text-secondary-900">
            <i className="ri-settings-3-line text-[12px]" aria-hidden="true" />
          </span>
          <span>
            El impuesto por defecto, la vigencia y las condiciones legales de las propuestas se ajustan desde
            <Link to="/cotizaciones" className="mx-1 cursor-pointer font-medium text-primary-700 hover:text-primary-800">
              Cotizaciones → Mi plantilla
            </Link>
            .
          </span>
        </div>
        {template && (
          <span className="whitespace-nowrap rounded-full border border-background-300 bg-background-100 px-2.5 py-1 text-[11px] text-foreground-600">
            Plantilla activa: {template.name}
          </span>
        )}
      </div>
    </div>
  );
}

