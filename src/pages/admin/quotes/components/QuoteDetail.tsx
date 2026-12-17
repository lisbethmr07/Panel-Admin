import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import QuoteDocument from "@/pages/admin/quotes/components/QuoteDocument";
import { downloadQuotePdf } from "@/lib/nexora/quotePdf";
import { quoteStatusMeta } from "@/lib/nexora/status";
import type { Customer, Quote, QuoteStatus, QuoteTemplate } from "@/lib/nexora/types";

interface QuoteDetailProps {
  quote: Quote;
  customer?: Customer;
  template?: QuoteTemplate;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onApprove: () => void;
  onStatus: (status: QuoteStatus) => void;
  onShare: () => void;
  onClose: () => void;
}

export default function QuoteDetail({
  quote,
  customer,
  template,
  canEdit,
  onEdit,
  onDelete,
  onApprove,
  onStatus,
  onShare,
  onClose,
}: QuoteDetailProps) {
  return (
    <div className="space-y-4">
      <QuoteDocument quote={quote} customer={customer} template={template} />

      {quote.status === "aprobada" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary-200 bg-primary-50 px-3 py-2 text-[11px] text-primary-900">
          <span className="flex items-center gap-1.5">
            <i className="ri-checkbox-circle-line" aria-hidden="true" />
            Aprobada. El cobro ya está registrado en Pagos.
          </span>
          <Link
            to="/pagos"
            className="flex cursor-pointer items-center gap-1 whitespace-nowrap font-medium text-primary-800 hover:text-primary-900"
          >
            Ver en Pagos
            <i className="ri-arrow-right-line" aria-hidden="true" />
          </Link>
        </div>
      )}

      <div className="print-hidden flex flex-wrap items-center justify-between gap-2 border-t border-background-200 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={quoteStatusMeta[quote.status].tone}>{quoteStatusMeta[quote.status].label}</Badge>
          <button
            type="button"
            onClick={() => downloadQuotePdf({ quote, customer, template })}
            className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium text-foreground-600 hover:bg-background-200 hover:text-foreground-900"
          >
            <i className="ri-download-2-line" aria-hidden="true" />
            Descargar PDF
          </button>
          <button
            type="button"
            onClick={onShare}
            className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium text-primary-700 hover:bg-primary-50 hover:text-primary-800"
          >
            <i className="ri-mail-send-line" aria-hidden="true" />
            Compartir por correo
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium text-foreground-600 hover:bg-background-200 hover:text-foreground-900"
          >
            <i className="ri-printer-line" aria-hidden="true" />
            Imprimir
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {quote.status === "borrador" && (
            <Button size="sm" variant="outline" icon="ri-send-plane-line" onClick={() => onStatus("enviada")}>
              Marcar enviada
            </Button>
          )}
          {quote.status === "enviada" && (
            <Button size="sm" variant="outline" icon="ri-chat-3-line" onClick={() => onStatus("negociacion")}>
              En negociación
            </Button>
          )}
          {quote.status !== "aprobada" && (
            <Button size="sm" icon="ri-checkbox-circle-line" onClick={onApprove}>
              Aprobar y generar cobro
            </Button>
          )}
          {quote.status !== "rechazada" && quote.status !== "aprobada" && (
            <Button size="sm" variant="ghost" onClick={() => onStatus("rechazada")}>
              Rechazar
            </Button>
          )}
          {canEdit && (
            <Button size="sm" variant="secondary" icon="ri-pencil-line" onClick={onEdit}>
              Editar
            </Button>
          )}
          {canEdit && (
            <Button size="sm" variant="ghost" icon="ri-delete-bin-line" onClick={onDelete}>
              Eliminar
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </div>
  );
}