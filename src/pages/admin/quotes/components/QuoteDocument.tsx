import Badge from "@/components/base/Badge";
import { computeQuoteTotals } from "@/lib/nexora/calc";
import { formatDate, money } from "@/lib/nexora/format";
import { quoteStatusMeta } from "@/lib/nexora/status";
import type { Customer, Quote, QuoteTemplate } from "@/lib/nexora/types";

interface QuoteDocumentProps {
  quote: Quote;
  customer?: Customer;
  template?: QuoteTemplate;
}

export default function QuoteDocument({ quote, customer, template }: QuoteDocumentProps) {
  const totals = computeQuoteTotals(quote);
  const companyName = template?.companyName || "Nexora Digital";
  const companyLines = [template?.companyAddress, template?.companyEmail, template?.companyPhone].filter(
    Boolean,
  );

  return (
    <article className="quote-print rounded-lg border border-background-200 bg-background-50 p-5 md:p-6">
      <header className="flex flex-col gap-4 border-b border-background-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-700">
            <span className="h-px w-4 bg-accent-500" aria-hidden="true" />
            {template?.companyTagline || "Propuesta comercial"}
          </p>
          <h3 className="mt-1.5 font-heading text-lg font-semibold text-foreground-950">{companyName}</h3>
          <div className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-foreground-500">
            {companyLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="text-[10px] uppercase tracking-[0.18em] text-foreground-400">Cotización</p>
          <p className="font-heading text-base font-semibold text-foreground-950">{quote.code}</p>
          <div className="mt-1.5 flex sm:justify-end">
            <Badge tone={quoteStatusMeta[quote.status].tone}>
              {quoteStatusMeta[quote.status].label}
            </Badge>
          </div>
          <p className="mt-2 text-[11px] text-foreground-500">Emitida {formatDate(quote.quoteDate)}</p>
          <p className="text-[11px] text-foreground-500">Vigente hasta {formatDate(quote.validUntil)}</p>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-md bg-background-100 p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-foreground-400">Cliente</p>
          <p className="mt-1 truncate text-[13px] font-semibold text-foreground-900">
            {customer?.company ?? "Cliente sin asignar"}
          </p>
          {customer?.taxId && <p className="text-[11px] text-foreground-500">NIT {customer.taxId}</p>}
          {(customer?.city || customer?.country) && (
            <p className="text-[11px] text-foreground-500">
              {[customer?.city, customer?.country].filter(Boolean).join(", ")}
            </p>
          )}
        </div>
        <div className="min-w-0 rounded-md bg-background-100 p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-foreground-400">Propuesta</p>
          <p className="mt-1 text-[13px] font-semibold text-foreground-900">{quote.title}</p>
          {quote.notes && (
            <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-foreground-500">{quote.notes}</p>
          )}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-background-200 text-[10px] uppercase tracking-[0.1em] text-foreground-400">
              <th className="py-2 pr-3 font-medium">Concepto</th>
              <th className="px-2 py-2 text-center font-medium">Cant.</th>
              <th className="px-2 py-2 text-right font-medium">Precio</th>
              <th className="py-2 pl-3 text-right font-medium">Importe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-background-200">
            {quote.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2.5 pr-3 text-[12px] text-foreground-800">{item.description || "—"}</td>
                <td className="px-2 py-2.5 text-center text-[12px] text-foreground-600">{item.quantity}</td>
                <td className="whitespace-nowrap px-2 py-2.5 text-right text-[12px] text-foreground-600">
                  {money(item.unitPrice, true)}
                </td>
                <td className="whitespace-nowrap py-2.5 pl-3 text-right text-[12px] font-medium text-foreground-900">
                  {money(item.quantity * item.unitPrice, true)}
                </td>
              </tr>
            ))}
            {quote.items.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-center text-[12px] text-foreground-400">
                  Esta cotización aún no tiene conceptos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col items-end gap-2">
        <div className="w-full max-w-xs space-y-1.5 text-[12px]">
          <div className="flex items-center justify-between text-foreground-600">
            <span>Subtotal</span>
            <span>{money(totals.subtotal, true)}</span>
          </div>
          {totals.discount > 0 && (
            <div className="flex items-center justify-between text-foreground-600">
              <span>Descuento</span>
              <span>−{money(totals.discount, true)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-foreground-600">
            <span>Impuesto ({quote.taxRate}%)</span>
            <span>{money(totals.tax, true)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between rounded-md bg-foreground-950 px-3 py-2 text-background-50">
            <span className="text-[11px] uppercase tracking-[0.1em]">Total</span>
            <span className="font-heading text-base font-semibold">{money(totals.total, true)}</span>
          </div>
        </div>
      </div>

      {quote.terms && (
        <div className="mt-5 border-t border-background-200 pt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground-400">
            Condiciones
          </p>
          <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-foreground-600">
            {quote.terms}
          </p>
        </div>
      )}

      {template?.footerNote && (
        <p className="mt-4 border-t border-dashed border-background-300 pt-3 text-[11px] leading-relaxed text-foreground-500">
          {template.footerNote}
        </p>
      )}
    </article>
  );
}