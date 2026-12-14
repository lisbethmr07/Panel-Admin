import { formatDate, money } from "@/lib/nexora/format";
import type { Customer, Payment, QuoteTemplate } from "@/lib/nexora/types";

interface PaymentReceiptProps {
  payment: Payment;
  customer?: Customer;
  template?: QuoteTemplate;
}

/** Comprobante de pago emitido automáticamente al marcar un cobro como pagado. */
export default function PaymentReceipt({ payment, customer, template }: PaymentReceiptProps) {
  const companyName = template?.companyName || "Nexora Digital";
  const companyLines = [
    template?.companyAddress,
    template?.companyTaxId ? `NIT ${template.companyTaxId}` : "",
    template?.companyEmail,
    template?.companyPhone,
    template?.companyWebsite,
  ].filter(Boolean);
  const folio = payment.receiptCode || "Se emite al confirmar el pago";

  const rows = [
    { label: "Concepto", value: payment.concept || "—" },
    { label: "Fecha de pago", value: formatDate(payment.date) },
    {
      label: "Período cubierto",
      value: `${formatDate(payment.periodStart)} — ${formatDate(payment.periodEnd)}`,
    },
    { label: "Referencia", value: payment.reference || "—" },
    { label: "Moneda", value: payment.currency },
  ];

  return (
    <article className="quote-print rounded-lg border border-background-200 bg-background-50 p-5 md:p-6">
      <header className="flex flex-col gap-4 border-b border-background-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-700">
            <span className="h-px w-4 bg-accent-500" aria-hidden="true" />
            {template?.companyTagline || "Comprobante de pago"}
          </p>
          <h3 className="mt-1.5 font-heading text-lg font-semibold text-foreground-950">{companyName}</h3>
          <div className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-foreground-500">
            {companyLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="text-[10px] uppercase tracking-[0.18em] text-foreground-400">Comprobante</p>
          <p className="font-heading text-base font-semibold text-foreground-950">{folio}</p>
          <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary-900">
            <i className="ri-shield-check-line text-[12px]" aria-hidden="true" />
            {payment.status === "pagado" ? "Pagado" : "Pendiente"}
          </p>
          <p className="mt-2 text-[11px] text-foreground-500">
            Emitido {formatDate(payment.date)}
          </p>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-md bg-background-100 p-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-foreground-400">Recibido de</p>
          <p className="mt-1 truncate text-[13px] font-semibold text-foreground-900">
            {customer?.company ?? "Cliente sin asignar"}
          </p>
          {customer?.taxId && <p className="text-[11px] text-foreground-500">NIT {customer.taxId}</p>}
          {(customer?.city || customer?.country) && (
            <p className="text-[11px] text-foreground-500">
              {[customer?.city, customer?.country].filter(Boolean).join(", ")}
            </p>
          )}
          {customer?.contacts[0]?.email && (
            <p className="truncate text-[11px] text-foreground-500">{customer.contacts[0].email}</p>
          )}
        </div>
        <div className="flex min-w-0 flex-col justify-between rounded-md bg-background-100 p-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-foreground-400">Monto recibido</p>
            <p className="mt-1 font-heading text-2xl font-semibold text-foreground-950">
              {money(payment.amount, true)}
            </p>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-foreground-400">
            Documento generado automáticamente por el panel de {companyName}.
          </p>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-md border border-background-200">
        <table className="w-full text-left text-sm">
          <tbody className="divide-y divide-background-200">
            {rows.map((row) => (
              <tr key={row.label}>
                <th className="w-40 bg-background-100 px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.1em] text-foreground-400">
                  {row.label}
                </th>
                <td className="px-3 py-2.5 text-[12px] text-foreground-800">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end">
        <div className="w-full max-w-xs space-y-1.5 text-[12px]">
          <div className="flex items-center justify-between text-foreground-600">
            <span>Importe</span>
            <span>{money(payment.amount, true)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between rounded-md bg-foreground-950 px-3 py-2 text-background-50">
            <span className="text-[11px] uppercase tracking-[0.1em]">Total pagado</span>
            <span className="font-heading text-base font-semibold">{money(payment.amount, true)}</span>
          </div>
        </div>
      </div>

      {template?.footerNote && (
        <p className="mt-4 border-t border-dashed border-background-300 pt-3 text-[11px] leading-relaxed text-foreground-500">
          {template.footerNote}
        </p>
      )}
    </article>
  );
}