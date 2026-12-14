import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card, { CardHeader } from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import PaymentForm from "@/pages/admin/payments/components/PaymentForm";
import PaymentReceipt from "@/pages/admin/payments/components/PaymentReceipt";
import { useNexora } from "@/lib/nexora/store";
import { paymentStatusMeta } from "@/lib/nexora/status";
import { formatDate, money } from "@/lib/nexora/format";
import type { Customer, Payment } from "@/lib/nexora/types";

interface CustomerPaymentsCardProps {
  customer: Customer;
  canEdit: boolean;
}

export default function CustomerPaymentsCard({ customer, canEdit }: CustomerPaymentsCardProps) {
  const { data, addPayment, updatePayment, deletePayment, setPaymentStatus } = useNexora();
  const [formState, setFormState] = useState<{ open: boolean; item?: Payment }>({ open: false });
  const [toDelete, setToDelete] = useState<Payment | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const receipt = data.payments.find((item) => item.id === receiptId) ?? null;
  const companyTemplate = data.quoteTemplates.find((item) => item.isDefault) ?? data.quoteTemplates[0];

  const payments = useMemo(
    () =>
      data.payments
        .filter((item) => item.customerId === customer.id)
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [data.payments, customer.id],
  );

  const orderedCustomers = useMemo(
    () => [customer, ...data.customers.filter((item) => item.id !== customer.id)],
    [data.customers, customer],
  );

  return (
    <Card>
      <CardHeader
        title="Pagos"
        subtitle="Historial de cobros del cliente"
        action={
          canEdit ? (
            <Button
              size="sm"
              variant="outline"
              icon="ri-add-line"
              onClick={() => setFormState({ open: true })}
            >
              Registrar
            </Button>
          ) : undefined
        }
      />

      {payments.length === 0 ? (
        <p className="text-xs text-foreground-400">Sin pagos registrados para este cliente.</p>
      ) : (
        <ul className="space-y-2.5">
          {payments.map((payment) => (
            <li key={payment.id} className="rounded-md border border-background-200 px-3 py-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 truncate text-[12px] text-foreground-800">{payment.concept}</p>
                <Badge tone={paymentStatusMeta[payment.status].tone}>
                  {paymentStatusMeta[payment.status].label}
                </Badge>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-foreground-500">
                <span>{formatDate(payment.date)}</span>
                <span className="font-semibold text-foreground-900">{money(payment.amount)}</span>
              </div>
              {payment.status === "pagado" && (
                <button
                  type="button"
                  onClick={() => setReceiptId(payment.id)}
                  className="mt-2 flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-background-300 px-2 py-1 text-[11px] font-medium text-foreground-700 transition-colors hover:bg-background-200 hover:text-foreground-900"
                >
                  <i className="ri-file-text-line text-[13px]" aria-hidden="true" />
                  Ver comprobante
                  <span className="text-foreground-400">· {payment.receiptCode}</span>
                </button>
              )}
              {canEdit && (
                <div className="mt-2 flex flex-wrap items-center justify-end gap-1">
                  {payment.status !== "pagado" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      icon="ri-check-double-line"
                      onClick={() => setPaymentStatus(payment.id, "pagado")}
                    >
                      Marcar pagado
                    </Button>
                  )}
                  <button
                    type="button"
                    aria-label={`Editar ${payment.concept}`}
                    title="Editar pago"
                    onClick={() => setFormState({ open: true, item: payment })}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                  >
                    <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${payment.concept}`}
                    title="Eliminar pago"
                    onClick={() => setToDelete(payment)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                  >
                    <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/pagos"
        className="mt-3 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-primary-700 hover:text-primary-800"
      >
        Ver todos los pagos
        <i className="ri-arrow-right-line" aria-hidden="true" />
      </Link>

      <Modal
        open={formState.open}
        onClose={() => setFormState({ open: false })}
        title={formState.item ? "Editar pago" : "Registrar pago"}
        subtitle="Solo referencia y enlace del procesador. Nunca datos de tarjeta."
        width="lg"
      >
        <PaymentForm
          customers={orderedCustomers}
          subscriptions={data.subscriptions}
          initial={formState.item}
          onCancel={() => setFormState({ open: false })}
          onSubmit={(payment) => {
            if (formState.item) {
              updatePayment(payment);
            } else {
              addPayment(payment);
            }
            setFormState({ open: false });
          }}
        />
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
            <PaymentReceipt payment={receipt} customer={customer} template={companyTemplate} />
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

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar pago"
        message={`Se eliminará el cobro "${toDelete?.concept ?? ""}" del historial de ${customer.company}.`}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) deletePayment(toDelete.id);
          setToDelete(null);
        }}
      />
    </Card>
  );
}