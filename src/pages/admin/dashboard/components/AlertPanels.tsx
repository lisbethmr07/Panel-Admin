import { useState } from "react";
import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Card, { CardHeader } from "@/components/base/Card";
import WhatsAppReminderModal from "@/pages/admin/payments/components/WhatsAppReminderModal";
import { money, formatDate, relativeDay } from "@/lib/nexora/format";
import { reminderContact } from "@/lib/nexora/whatsapp";
import { paymentStatusMeta, subscriptionStatusMeta } from "@/lib/nexora/status";
import type { Customer, Payment, Subscription } from "@/lib/nexora/types";

interface PanelProps {
  subscriptions: Subscription[];
  payments: Payment[];
  customers: Customer[];
}

function nameOf(customers: Customer[], id: string): string {
  return customers.find((item) => item.id === id)?.company ?? "Cliente";
}

export function RenewalPanel({ subscriptions, customers }: PanelProps) {
  const items = subscriptions.slice(0, 5);

  return (
    <Card>
      <CardHeader
        title="Renovaciones próximas"
        subtitle="Suscripciones activas o pendientes que vencen en los próximos 30 días."
        action={
          <Link
            to="/suscripciones"
            className="whitespace-nowrap text-[11px] font-medium text-primary-700 hover:text-primary-800"
          >
            Ver todas
          </Link>
        }
      />
      {items.length === 0 && (
        <p className="rounded-md bg-background-100 px-3 py-6 text-center text-xs text-foreground-500">
          Sin renovaciones en los próximos 30 días.
        </p>
      )}
      <ul className="divide-y divide-background-200">
        {items.map((sub) => (
          <li key={sub.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-foreground-900">
                {nameOf(customers, sub.customerId)}
              </p>
              <p className="truncate text-[11px] text-foreground-500">
                {sub.planName} · {money(sub.amount)} {sub.billingCycle === "anual" ? "anual" : "mensual"}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-foreground-400">
                <i className="ri-calendar-event-line" aria-hidden="true" />
                {formatDate(sub.nextRenewal)} · {relativeDay(sub.nextRenewal)}
              </p>
            </div>
            <Badge tone={subscriptionStatusMeta[sub.status].tone}>
              {subscriptionStatusMeta[sub.status].label}
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function OverduePanel({ payments, customers }: PanelProps) {
  const [reminderId, setReminderId] = useState<string | null>(null);
  const items = payments.slice(0, 5);
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const reminder = payments.find((item) => item.id === reminderId) ?? null;
  const reminderCustomer = customers.find((item) => item.id === reminder?.customerId) ?? null;

  return (
    <Card>
      <CardHeader
        title="Pagos vencidos"
        subtitle="Requieren seguimiento de cobro."
        action={
          <Link
            to="/pagos"
            className="whitespace-nowrap text-[11px] font-medium text-primary-700 hover:text-primary-800"
          >
            Ir a pagos
          </Link>
        }
      />
      {items.length === 0 ? (
        <p className="rounded-md bg-background-100 px-3 py-6 text-center text-xs text-foreground-500">
          Sin pagos vencidos. Todo al día.
        </p>
      ) : (
        <>
          <ul className="space-y-2.5">
            {items.map((payment) => (
              <li
                key={payment.id}
                className="flex items-start justify-between gap-3 rounded-md border border-background-200 bg-background-100 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-foreground-900">
                    {nameOf(customers, payment.customerId)}
                  </p>
                  <p className="truncate text-[11px] text-foreground-500">{payment.concept}</p>
                  <p className="mt-0.5 text-[11px] text-primary-700">
                    {relativeDay(payment.date)} · ref. {payment.reference}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[13px] font-semibold text-foreground-900">{money(payment.amount)}</p>
                  <div className="mt-1 flex items-center justify-end gap-1.5">
                    <span className="text-[10px] text-foreground-400">
                      {paymentStatusMeta[payment.status].label}
                    </span>
                    {reminderContact(customers.find((item) => item.id === payment.customerId)) && (
                      <button
                        type="button"
                        onClick={() => setReminderId(payment.id)}
                        aria-label={`Recordar por WhatsApp ${payment.concept}`}
                        title="Recordar por WhatsApp"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-accent-700 transition-colors hover:bg-accent-100"
                      >
                        <i className="ri-whatsapp-line text-[14px]" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center justify-between border-t border-background-200 pt-2.5 text-[11px] text-foreground-500">
            Total vencido
            <span className="text-[13px] font-semibold text-primary-700">{money(total)}</span>
          </p>
        </>
      )}

      <WhatsAppReminderModal
        open={Boolean(reminderId)}
        onClose={() => setReminderId(null)}
        payment={reminder}
        customer={reminderCustomer}
      />
    </Card>
  );
}