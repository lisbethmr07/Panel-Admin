import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import PageHeader from "@/components/base/PageHeader";
import SearchInput from "@/components/base/SearchInput";
import SectionTabs from "@/components/base/SectionTabs";
import { SelectInput } from "@/components/base/FormField";
import StatCard, { EmptyState } from "@/components/base/StatCard";
import QuoteDetail from "@/pages/admin/quotes/components/QuoteDetail";
import QuoteForm from "@/pages/admin/quotes/components/QuoteForm";
import QuoteShareModal from "@/pages/admin/quotes/components/QuoteShareModal";
import QuoteTemplatePanel from "@/pages/admin/quotes/components/QuoteTemplatePanel";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";
import { approvedQuoteTotal, computeQuoteTotals, nextQuoteCode, quotesAwaitingResponse } from "@/lib/nexora/calc";
import { daysUntil, formatDate, money, relativeDay } from "@/lib/nexora/format";
import { QUOTE_STATUSES, quoteStatusMeta } from "@/lib/nexora/status";
import type { Quote, QuoteStatus } from "@/lib/nexora/types";

type QuotesTab = "cotizaciones" | "plantilla";

export default function QuotesPage() {
  const { data, addQuote, updateQuote, deleteQuote, setQuoteStatus, approveQuote, saveQuoteTemplate } = useNexora();
  const [tab, setTab] = useState<QuotesTab>("cotizaciones");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"todos" | QuoteStatus>("todos");
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Quote | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [shareId, setShareId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const session = loadSession();
  const canEdit = canManage(session, "cotizaciones");

  const defaultTemplate = data.quoteTemplates.find((item) => item.isDefault) ?? data.quoteTemplates[0];

  const totals = useMemo(() => {
    const pipeline = data.quotes
      .filter((quote) => quote.status === "enviada")
      .reduce((sum, quote) => sum + computeQuoteTotals(quote).total, 0);
    const approved = approvedQuoteTotal(data.quotes);
    const approvedCount = data.quotes.filter((quote) => quote.status === "aprobada").length;
    const rejectedCount = data.quotes.filter((quote) => quote.status === "rechazada").length;
    const decided = approvedCount + rejectedCount;
    const conversion = decided > 0 ? Math.round((approvedCount / decided) * 100) : 0;
    return {
      pipeline,
      approved,
      awaiting: quotesAwaitingResponse(data.quotes).length,
      conversion,
    };
  }, [data.quotes]);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.quotes
      .filter((quote) => (status === "todos" ? true : quote.status === status))
      .filter((quote) => {
        if (!term) return true;
        const customer = data.customers.find((item) => item.id === quote.customerId);
        return `${quote.code} ${quote.title} ${customer?.company ?? ""}`.toLowerCase().includes(term);
      })
      .slice()
      .sort((a, b) => (a.quoteDate < b.quoteDate ? 1 : -1));
  }, [data.quotes, data.customers, query, status]);

  const detail = data.quotes.find((item) => item.id === detailId);
  const sharing = data.quotes.find((item) => item.id === shareId);
  const suggestedCode = nextQuoteCode(data.quotes);

  const templateFor = (quote: Quote) =>
    data.quoteTemplates.find((item) => item.id === quote.templateId) ?? defaultTemplate;

  const closeDetail = () => setDetailId(null);

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Ventas"
        title="Cotizaciones"
        description="Crea propuestas para tus clientes con tu plantilla y, al aprobarlas, el cobro pasa automáticamente a Pagos."
        actions={
          tab === "cotizaciones" ? (
            <Button icon="ri-add-line" onClick={() => setOpenForm(true)}>
              Nueva cotización
            </Button>
          ) : undefined
        }
      />

      <SectionTabs
        label="Vistas de cotizaciones"
        tabs={[
          { key: "cotizaciones", label: "Cotizaciones", icon: "ri-file-list-3-line", count: data.quotes.length },
          { key: "plantilla", label: "Mi plantilla", icon: "ri-layout-top-line", count: data.quoteTemplates.length },
        ]}
        active={tab}
        onChange={(key) => setTab(key as QuotesTab)}
      />

      {tab === "plantilla" ? (
        <QuoteTemplatePanel template={defaultTemplate} canEdit={canEdit} onSave={saveQuoteTemplate} />
      ) : (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="En negociación"
              value={money(totals.pipeline)}
              hint={`${totals.awaiting} propuestas esperando respuesta`}
              icon="ri-send-plane-line"
              tone="accent"
            />
            <StatCard
              label="Aprobado"
              value={money(totals.approved)}
              hint="Monto cerrado convertido en cobro"
              icon="ri-checkbox-circle-line"
              tone="primary"
            />
            <StatCard
              label="Cotizaciones"
              value={String(data.quotes.length)}
              hint="Historial completo de propuestas"
              icon="ri-file-list-3-line"
              tone="secondary"
            />
            <StatCard
              label="Tasa de aprobación"
              value={`${totals.conversion}%`}
              hint="Aprobadas sobre propuestas decididas"
              icon="ri-pie-chart-line"
            />
          </div>

          <Card padded={false}>
            <div className="flex flex-col gap-3 border-b border-background-200 p-4 xl:flex-row xl:items-center xl:justify-between">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Buscar folio, propuesta o cliente…"
                label="Buscar cotizaciones"
              />
              <div className="flex items-center gap-2">
                <label htmlFor="quote-status" className="text-[11px] text-foreground-500">
                  Estado
                </label>
                <SelectInput
                  id="quote-status"
                  name="status_filter"
                  value={status}
                  className="w-40"
                  onChange={(event) => setStatus(event.target.value as "todos" | QuoteStatus)}
                >
                  <option value="todos">Todos</option>
                  {QUOTE_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {quoteStatusMeta[item].label}
                    </option>
                  ))}
                </SelectInput>
              </div>
            </div>

            {rows.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon="ri-file-list-3-line"
                  title="Sin cotizaciones que coincidan"
                  description="Crea una propuesta nueva o ajusta los filtros de búsqueda."
                />
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-background-200 text-[11px] uppercase tracking-[0.1em] text-foreground-400">
                        <th className="px-4 py-2.5 font-medium">Folio / Propuesta</th>
                        <th className="px-4 py-2.5 font-medium">Cliente</th>
                        <th className="px-4 py-2.5 font-medium">Total</th>
                        <th className="px-4 py-2.5 font-medium">Vigencia</th>
                        <th className="px-4 py-2.5 font-medium">Estado</th>
                        <th className="px-4 py-2.5" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-background-200">
                      {rows.map((quote) => {
                        const customer = data.customers.find((item) => item.id === quote.customerId);
                        const total = computeQuoteTotals(quote).total;
                        return (
                          <tr key={quote.id} className="hover:bg-background-100">
                            <td className="px-4 py-3">
                              <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-foreground-400">
                                {quote.code}
                              </p>
                              <p className="max-w-[280px] truncate font-medium text-foreground-900">
                                {quote.title}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-[12px] text-foreground-700">
                              {customer?.company ?? "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-[13px] font-medium text-foreground-900">
                              {money(total, true)}
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-[12px] text-foreground-700">{formatDate(quote.validUntil)}</p>
                              <p className="text-[10px] text-foreground-400">
                                {quote.status === "aprobada" || quote.status === "rechazada"
                                  ? formatDate(quote.quoteDate)
                                  : relativeDay(quote.validUntil)}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <Badge tone={quoteStatusMeta[quote.status].tone}>
                                {quoteStatusMeta[quote.status].label}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {quote.status !== "aprobada" && (
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => approveQuote(quote.id)}
                                    title="Aprobar y generar el cobro en Pagos"
                                  >
                                    Aprobar
                                  </Button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setDetailId(quote.id)}
                                  className="cursor-pointer whitespace-nowrap text-[12px] font-medium text-primary-700 hover:text-primary-800"
                                >
                                  Ver
                                </button>
                                {canEdit && (
                                  <>
                                    <button
                                      type="button"
                                      aria-label={`Editar ${quote.code}`}
                                      title="Editar cotización"
                                      onClick={() => setEditing(quote)}
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                                    >
                                      <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Eliminar ${quote.code}`}
                                      title="Eliminar cotización"
                                      onClick={() => setDeletingId(quote.id)}
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                                    >
                                      <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <ul className="divide-y divide-background-200 lg:hidden">
                  {rows.map((quote) => {
                    const customer = data.customers.find((item) => item.id === quote.customerId);
                    const total = computeQuoteTotals(quote).total;
                    const expiring = quote.status === "enviada" && daysUntil(quote.validUntil) <= 3;
                    return (
                      <li key={quote.id} className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-foreground-400">
                              {quote.code}
                            </p>
                            <p className="truncate text-sm font-medium text-foreground-900">{quote.title}</p>
                            <p className="truncate text-[11px] text-foreground-500">{customer?.company ?? "—"}</p>
                          </div>
                          <Badge tone={quoteStatusMeta[quote.status].tone}>
                            {quoteStatusMeta[quote.status].label}
                          </Badge>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-foreground-500">
                          <span className={expiring ? "text-primary-700" : ""}>
                            Vence {formatDate(quote.validUntil)}
                          </span>
                          <span className="text-[13px] font-semibold text-foreground-900">
                            {money(total, true)}
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailId(quote.id)}
                            className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                          >
                            Ver documento
                          </button>
                          {quote.status !== "aprobada" && (
                            <button
                              type="button"
                              onClick={() => approveQuote(quote.id)}
                              className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-primary-300 bg-primary-50 py-1.5 text-[12px] font-medium text-primary-900"
                            >
                              Aprobar
                            </button>
                          )}
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                onClick={() => setEditing(quote)}
                                className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingId(quote.id)}
                                className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-primary-700"
                              >
                                Eliminar
                              </button>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </Card>
        </>
      )}

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title="Nueva cotización"
        subtitle="Propuesta comercial con la plantilla de Nexora."
        width="lg"
      >
        <QuoteForm
          customers={data.customers}
          templates={data.quoteTemplates}
          suggestedCode={suggestedCode}
          onCancel={() => setOpenForm(false)}
          onSubmit={(quote: Quote) => {
            addQuote(quote);
            setOpenForm(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar cotización"
        subtitle="Ajusta conceptos, montos, vigencia o condiciones."
        width="lg"
      >
        {editing && (
          <QuoteForm
            customers={data.customers}
            templates={data.quoteTemplates}
            suggestedCode={editing.code}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(quote: Quote) => {
              updateQuote(quote);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(detail)}
        onClose={closeDetail}
        title={detail ? detail.code : "Cotización"}
        subtitle={detail ? detail.title : ""}
        width="lg"
      >
        {detail && (
          <QuoteDetail
            quote={detail}
            customer={data.customers.find((item) => item.id === detail.customerId)}
            template={templateFor(detail)}
            canEdit={canEdit}
            onEdit={() => {
              setEditing(detail);
              closeDetail();
            }}
            onDelete={() => {
              setDeletingId(detail.id);
              closeDetail();
            }}
            onApprove={() => approveQuote(detail.id)}
            onStatus={(next) => setQuoteStatus(detail.id, next)}
            onShare={() => setShareId(detail.id)}
            onClose={closeDetail}
          />
        )}
      </Modal>

      {sharing && (
        <QuoteShareModal
          open={Boolean(shareId)}
          quote={sharing}
          customer={data.customers.find((item) => item.id === sharing.customerId)}
          template={templateFor(sharing)}
          onClose={() => setShareId(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Eliminar cotización"
        message="Se eliminará esta propuesta. Si ya estaba aprobada, el cobro registrado en Pagos se conserva."
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteQuote(deletingId);
          setDeletingId(null);
        }}
      />

      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-foreground-400">
        <span className="flex items-center gap-1">
          <i className="ri-layout-top-line" aria-hidden="true" />
          Plantilla activa: {defaultTemplate?.name ?? "Sin plantilla"}
        </span>
        <span className="flex items-center gap-1">
          <i className="ri-arrow-right-line" aria-hidden="true" />
          <Link to="/pagos" className="cursor-pointer font-medium text-primary-700 hover:text-primary-800">
            Revisar cobros generados
          </Link>
        </span>
      </p>
    </div>
  );
}