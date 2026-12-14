import { useMemo, useState } from "react";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import PageHeader from "@/components/base/PageHeader";
import SearchInput from "@/components/base/SearchInput";
import { SelectInput } from "@/components/base/FormField";
import StatCard, { EmptyState } from "@/components/base/StatCard";
import PaymentForm from "@/pages/admin/payments/components/PaymentForm";
import PaymentReceipt from "@/pages/admin/payments/components/PaymentReceipt";
import WhatsAppReminderModal from "@/pages/admin/payments/components/WhatsAppReminderModal";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";
import { daysUntil, formatDate, money, relativeDay, TODAY } from "@/lib/nexora/format";
import { PAYMENT_STATUSES, paymentStatusMeta } from "@/lib/nexora/status";
import type { Payment, PaymentStatus } from "@/lib/nexora/types";

type ViewFilter = "todos" | "proximos" | "vencidos";

const viewLabels: Record<ViewFilter, string> = {
  todos: "Todos",
  proximos: "Próximos",
  vencidos: "Vencidos",
};

export default function PaymentsPage() {
  const { data, addPayment, updatePayment, setPaymentStatus, deletePayment } = useNexora();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ViewFilter>("todos");
  const [status, setStatus] = useState<"todos" | PaymentStatus>("todos");
  const [openForm, setOpenForm] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reminderId, setReminderId] = useState<string | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const session = loadSession();
  const canEdit = canManage(session, "pagos");

  const collected = data.payments
    .filter((item) => item.status === "pagado" && item.date.startsWith(TODAY.slice(0, 7)))
    .reduce((sum, item) => sum + item.amount, 0);
  const pendingTotal = data.payments
    .filter((item) => item.status === "pendiente")
    .reduce((sum, item) => sum + item.amount, 0);
  const overdueTotal = data.payments
    .filter((item) => item.status === "vencido")
    .reduce((sum, item) => sum + item.amount, 0);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.payments
      .filter((payment) => (status === "todos" ? true : payment.status === status))
      .filter((payment) => {
        if (view === "vencidos") return payment.status === "vencido";
        if (view === "proximos")
          return payment.status !== "pagado" && daysUntil(payment.date) >= 0;
        return true;
      })
      .filter((payment) => {
        if (!term) return true;
        const customer = data.customers.find((item) => item.id === payment.customerId);
        return `${customer?.company ?? ""} ${payment.concept} ${payment.reference}`
          .toLowerCase()
          .includes(term);
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [data.payments, data.customers, query, status, view]);

  const detail = data.payments.find((item) => item.id === detailId);
  const reminder = data.payments.find((item) => item.id === reminderId) ?? null;
  const reminderCustomer = data.customers.find((item) => item.id === reminder?.customerId) ?? null;
  const receipt = data.payments.find((item) => item.id === receiptId) ?? null;
  const receiptCustomer = data.customers.find((item) => item.id === receipt?.customerId) ?? null;
  const companyTemplate = data.quoteTemplates.find((item) => item.isDefault) ?? data.quoteTemplates[0];

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Cobros"
        title="Pagos"
        description="Cobros a clientes: períodos, referencias y estado de cada pago."
        actions={
          <Button icon="ri-add-line" onClick={() => setOpenForm(true)}>
            Registrar pago
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Cobrado este mes"
          value={money(collected)}
          hint="Pagos con estado pagado en diciembre"
          icon="ri-wallet-3-line"
          tone="primary"
        />
        <StatCard label="Pendiente" value={money(pendingTotal)} hint="Programado, aún sin confirmar" icon="ri-time-line" tone="accent" />
        <StatCard label="Vencido" value={money(overdueTotal)} hint="Requiere gestión de cobro" icon="ri-alert-line" />
      </div>

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-background-200 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-full border border-background-300 bg-background-100 p-1">
              {(Object.keys(viewLabels) as ViewFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setView(key)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    view === key
                      ? "bg-foreground-950 text-background-50"
                      : "text-foreground-600 hover:text-foreground-900"
                  }`}
                >
                  {viewLabels[key]}
                </button>
              ))}
            </div>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Buscar cliente, concepto o referencia…"
              label="Buscar pagos"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="pay-status" className="text-[11px] text-foreground-500">
              Estado
            </label>
            <SelectInput
              id="pay-status"
              name="status_filter"
              value={status}
              className="w-36"
              onChange={(event) => setStatus(event.target.value as "todos" | PaymentStatus)}
            >
              <option value="todos">Todos</option>
              {PAYMENT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {paymentStatusMeta[item].label}
                </option>
              ))}
            </SelectInput>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon="ri-bank-card-line"
              title="Sin pagos que coincidan"
              description="Prueba con otra vista, estado o término de búsqueda."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-background-200 text-[11px] uppercase tracking-[0.1em] text-foreground-400">
                    <th className="px-4 py-2.5 font-medium">Cliente / Concepto</th>
                    <th className="px-4 py-2.5 font-medium">Monto</th>
                    <th className="px-4 py-2.5 font-medium">Fecha</th>
                    <th className="px-4 py-2.5 font-medium">Período cubierto</th>
                    <th className="px-4 py-2.5 font-medium">Referencia</th>
                    <th className="px-4 py-2.5 font-medium">Estado</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-200">
                  {rows.map((payment) => {
                    const customer = data.customers.find((item) => item.id === payment.customerId);
                    return (
                      <tr key={payment.id} className="hover:bg-background-100">
                        <td className="px-4 py-3">
                          <p className="font-medium text-foreground-900">{customer?.company ?? "—"}</p>
                          <p className="text-[11px] text-foreground-500">{payment.concept}</p>
                        </td>
                        <td className="px-4 py-3 text-[13px] font-medium text-foreground-900">
                          {money(payment.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[12px] text-foreground-700">{formatDate(payment.date)}</p>
                          {payment.status !== "pagado" && (
                            <p className="text-[10px] text-foreground-400">{relativeDay(payment.date)}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-foreground-600">
                          {formatDate(payment.periodStart)} — {formatDate(payment.periodEnd)}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-foreground-600">{payment.reference}</td>
                        <td className="px-4 py-3">
                          <Badge tone={paymentStatusMeta[payment.status].tone}>
                            {paymentStatusMeta[payment.status].label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {payment.status !== "pagado" && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setPaymentStatus(payment.id, "pagado");
                                  setReceiptId(payment.id);
                                }}
                              >
                                Marcar pagado
                              </Button>
                            )}
                            {payment.status === "pagado" && (
                              <button
                                type="button"
                                aria-label={`Comprobante de ${payment.concept}`}
                                title="Ver comprobante"
                                onClick={() => setReceiptId(payment.id)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 transition-colors hover:bg-background-200 hover:text-foreground-900"
                              >
                                <i className="ri-file-text-line text-[15px]" aria-hidden="true" />
                              </button>
                            )}
                            {payment.status !== "pagado" && (
                              <button
                                type="button"
                                aria-label={`Recordar por WhatsApp ${payment.concept}`}
                                title="Recordar por WhatsApp"
                                onClick={() => setReminderId(payment.id)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 transition-colors hover:bg-accent-100 hover:text-accent-800"
                              >
                                <i className="ri-whatsapp-line text-[15px]" aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDetailId(payment.id)}
                              className="cursor-pointer whitespace-nowrap text-[12px] font-medium text-primary-700 hover:text-primary-800"
                            >
                              Ver
                            </button>
                            {canEdit && (
                              <>
                                <button
                                  type="button"
                                  aria-label={`Editar ${payment.concept}`}
                                  title="Editar pago"
                                  onClick={() => setEditing(payment)}
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                                >
                                  <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Eliminar ${payment.concept}`}
                                  title="Eliminar pago"
                                  onClick={() => setDeletingId(payment.id)}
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
              {rows.map((payment) => {
                const customer = data.customers.find((item) => item.id === payment.customerId);
                return (
                  <li key={payment.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground-900">
                          {customer?.company ?? "—"}
                        </p>
                        <p className="truncate text-[11px] text-foreground-500">{payment.concept}</p>
                      </div>
                      <Badge tone={paymentStatusMeta[payment.status].tone}>
                        {paymentStatusMeta[payment.status].label}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-foreground-500">
                      <span>{formatDate(payment.date)}</span>
                      <span className="text-[13px] font-semibold text-foreground-900">
                        {money(payment.amount)}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailId(payment.id)}
                        className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                      >
                        Ver detalle
                      </button>
                      {payment.status === "pagado" && (
                        <button
                          type="button"
                          onClick={() => setReceiptId(payment.id)}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                        >
                          <i className="ri-file-text-line text-[14px]" aria-hidden="true" />
                          Comprobante
                        </button>
                      )}
                      {payment.status !== "pagado" && (
                        <button
                          type="button"
                          onClick={() => setReminderId(payment.id)}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-accent-300 bg-accent-50 py-1.5 text-[12px] font-medium text-accent-900"
                        >
                          <i className="ri-whatsapp-line text-[14px]" aria-hidden="true" />
                          WhatsApp
                        </button>
                      )}
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditing(payment)}
                            className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingId(payment.id)}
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

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title="Registrar pago"
        subtitle="Datos de demostración guardados en este navegador."
        width="lg"
      >
        <PaymentForm
          customers={data.customers}
          subscriptions={data.subscriptions}
          onCancel={() => setOpenForm(false)}
          onSubmit={(payment: Payment) => {
            addPayment(payment);
            setOpenForm(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar pago"
        subtitle="Actualiza monto, fechas, estado o referencia del cobro."
        width="lg"
      >
        {editing && (
          <PaymentForm
            customers={data.customers}
            subscriptions={data.subscriptions}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(payment: Payment) => {
              updatePayment(payment);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceiptId(null)}
        title="Comprobante de pago"
        subtitle={receipt ? `${receipt.concept} — se genera automáticamente al confirmar el pago.` : ""}
        width="lg"
      >
        {receipt && (
          <div className="space-y-3">
            <PaymentReceipt payment={receipt} customer={receiptCustomer} template={companyTemplate} />
            <div className="print-hidden flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setReceiptId(null)}>
                Cerrar
              </Button>
              <Button icon="ri-printer-line" onClick={() => window.print()}>
                Imprimir comprobante
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <WhatsAppReminderModal
        open={Boolean(reminderId)}
        onClose={() => setReminderId(null)}
        payment={reminder}
        customer={reminderCustomer}
      />

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Eliminar pago"
        message="Se eliminará el registro de este cobro y dejará de contar en los totales del panel."
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deletePayment(deletingId);
          if (deletingId && detailId === deletingId) setDetailId(null);
          setDeletingId(null);
        }}
      />

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetailId(null)}
        title="Detalle del pago"
        subtitle={detail ? detail.concept : ""}
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge tone={paymentStatusMeta[detail.status].tone}>
                {paymentStatusMeta[detail.status].label}
              </Badge>
              <p className="font-heading text-xl font-semibold text-foreground-950">{money(detail.amount)}</p>
            </div>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
              {[
                {
                  label: "Cliente",
                  value: data.customers.find((item) => item.id === detail.customerId)?.company ?? "—",
                },
                { label: "Fecha", value: formatDate(detail.date) },
                { label: "Inicio del período", value: formatDate(detail.periodStart) },
                { label: "Fin del período", value: formatDate(detail.periodEnd) },
                { label: "Referencia", value: detail.reference },
                { label: "Moneda", value: detail.currency },
              ].map((row) => (
                <div key={row.label} className="min-w-0 border-b border-background-200 pb-2">
                  <dt className="text-[10px] uppercase tracking-[0.1em] text-foreground-400">{row.label}</dt>
                  <dd className="mt-0.5 truncate text-[13px] text-foreground-800">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="rounded-md border border-background-200 bg-background-100 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-foreground-400">
                    Comprobante de pago
                  </p>
                  <p className="mt-0.5 truncate text-[13px] font-semibold text-foreground-900">
                    {detail.receiptCode ?? "Se emite al confirmar el pago"}
                  </p>
                </div>
                {detail.status === "pagado" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    icon="ri-file-text-line"
                    onClick={() => setReceiptId(detail.id)}
                  >
                    Ver comprobante
                  </Button>
                ) : (
                  <span className="whitespace-nowrap text-[10px] text-foreground-400">
                    Al confirmar el pago
                  </span>
                )}
              </div>
            </div>
            {detail.processorUrl && (
              <a
                href={detail.processorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[12px] font-medium text-primary-700 hover:text-primary-800"
              >
                <i className="ri-external-link-line" aria-hidden="true" />
                Ver en el procesador
              </a>
            )}
            {detail.status !== "pagado" && (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  className="flex-1"
                  icon="ri-check-double-line"
                  onClick={() => {
                    setPaymentStatus(detail.id, "pagado");
                    setDetailId(null);
                    setReceiptId(detail.id);
                  }}
                >
                  Marcar como pagado
                </Button>
                <Button
                  className="flex-1"
                  variant="outline"
                  icon="ri-whatsapp-line"
                  onClick={() => setReminderId(detail.id)}
                >
                  Recordar por WhatsApp
                </Button>
              </div>
            )}
            {canEdit && (
              <div className="flex flex-col gap-2 border-t border-background-200 pt-3 sm:flex-row sm:justify-end">
                <Button
                  variant="ghost"
                  icon="ri-delete-bin-line"
                  onClick={() => setDeletingId(detail.id)}
                >
                  Eliminar
                </Button>
                <Button
                  variant="secondary"
                  icon="ri-pencil-line"
                  onClick={() => {
                    setEditing(detail);
                    setDetailId(null);
                  }}
                >
                  Editar pago
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}