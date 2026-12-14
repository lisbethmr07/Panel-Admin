import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card, { CardHeader } from "@/components/base/Card";
import Modal from "@/components/base/Modal";
import QuoteForm from "@/pages/admin/quotes/components/QuoteForm";
import { useNexora } from "@/lib/nexora/store";
import { computeQuoteTotals, nextQuoteCode } from "@/lib/nexora/calc";
import { formatDate, money } from "@/lib/nexora/format";
import { quoteStatusMeta } from "@/lib/nexora/status";
import type { Customer, Quote } from "@/lib/nexora/types";

interface CustomerQuotesCardProps {
  customer: Customer;
  canEdit: boolean;
}

export default function CustomerQuotesCard({ customer, canEdit }: CustomerQuotesCardProps) {
  const { data, addQuote } = useNexora();
  const [open, setOpen] = useState(false);

  const quotes = useMemo(
    () =>
      data.quotes
        .filter((item) => item.customerId === customer.id)
        .slice()
        .sort((a, b) => (a.quoteDate < b.quoteDate ? 1 : -1)),
    [data.quotes, customer.id],
  );

  return (
    <Card>
      <CardHeader
        title="Cotizaciones"
        subtitle={`${quotes.length} propuestas para este cliente`}
        action={
          canEdit ? (
            <Button size="sm" variant="outline" icon="ri-add-line" onClick={() => setOpen(true)}>
              Nueva
            </Button>
          ) : undefined
        }
      />

      {quotes.length === 0 ? (
        <p className="text-xs text-foreground-400">Sin cotizaciones registradas para este cliente.</p>
      ) : (
        <ul className="space-y-2.5">
          {quotes.map((quote) => (
            <li key={quote.id} className="rounded-md border border-background-200 px-3 py-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-foreground-400">
                    {quote.code}
                  </p>
                  <p className="truncate text-[12px] text-foreground-800">{quote.title}</p>
                </div>
                <Badge tone={quoteStatusMeta[quote.status].tone}>{quoteStatusMeta[quote.status].label}</Badge>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-foreground-500">
                <span>Vence {formatDate(quote.validUntil)}</span>
                <span className="font-semibold text-foreground-900">
                  {money(computeQuoteTotals(quote).total, true)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/cotizaciones"
        className="mt-3 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-primary-700 hover:text-primary-800"
      >
        Ver todas las cotizaciones
        <i className="ri-arrow-right-line" aria-hidden="true" />
      </Link>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nueva cotización"
        subtitle={`Propuesta para ${customer.company}.`}
        width="lg"
      >
        <QuoteForm
          customers={[customer]}
          templates={data.quoteTemplates}
          suggestedCode={nextQuoteCode(data.quotes)}
          defaultCustomerId={customer.id}
          onCancel={() => setOpen(false)}
          onSubmit={(quote: Quote) => {
            addQuote(quote);
            setOpen(false);
          }}
        />
      </Modal>
    </Card>
  );
}