import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card, { CardHeader } from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import SubscriptionForm from "@/pages/admin/subscriptions/components/SubscriptionForm";
import { useNexora } from "@/lib/nexora/store";
import { subscriptionKindLabel, subscriptionStatusMeta } from "@/lib/nexora/status";
import { formatDate, money } from "@/lib/nexora/format";
import type { Customer, Subscription } from "@/lib/nexora/types";

interface CustomerSubscriptionsCardProps {
  customer: Customer;
  canEdit: boolean;
  author: string;
}

export default function CustomerSubscriptionsCard({
  customer,
  canEdit,
  author,
}: CustomerSubscriptionsCardProps) {
  const { data, addSubscription, updateSubscription, deleteSubscription } = useNexora();
  const [formState, setFormState] = useState<{ open: boolean; item?: Subscription }>({ open: false });
  const [toDelete, setToDelete] = useState<Subscription | null>(null);

  const subscriptions = useMemo(
    () => data.subscriptions.filter((item) => item.customerId === customer.id),
    [data.subscriptions, customer.id],
  );

  const orderedCustomers = useMemo(
    () => [customer, ...data.customers.filter((item) => item.id !== customer.id)],
    [data.customers, customer],
  );

  return (
    <Card>
      <CardHeader
        title="Suscripciones"
        subtitle="Servicios recurrentes asociados al cliente"
        action={
          canEdit ? (
            <Button
              size="sm"
              variant="outline"
              icon="ri-add-line"
              onClick={() => setFormState({ open: true })}
            >
              Nueva
            </Button>
          ) : undefined
        }
      />

      {subscriptions.length === 0 ? (
        <p className="text-xs text-foreground-400">Sin suscripciones registradas para este cliente.</p>
      ) : (
        <ul className="space-y-2.5">
          {subscriptions.map((sub) => (
            <li
              key={sub.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-background-200 px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-foreground-900">{sub.planName}</p>
                <p className="text-[11px] text-foreground-500">
                  {subscriptionKindLabel[sub.service]} · {sub.seats} {sub.unitLabel}
                </p>
                <p className="mt-0.5 text-[10px] text-foreground-400">
                  {sub.seats} × {money(sub.pricePerSeat, true)} por usuario
                </p>
                <p className="mt-0.5 text-[10px] text-foreground-400">
                  Renueva {formatDate(sub.nextRenewal)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-[13px] font-semibold text-foreground-900">{money(sub.amount)}</p>
                  <p className="text-[10px] text-foreground-400">
                    {sub.billingCycle === "anual" ? "anual" : "mensual"}
                  </p>
                </div>
                <Badge tone={subscriptionStatusMeta[sub.status].tone}>
                  {subscriptionStatusMeta[sub.status].label}
                </Badge>
                {canEdit && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Editar ${sub.planName}`}
                      title="Editar suscripción"
                      onClick={() => setFormState({ open: true, item: sub })}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                    >
                      <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${sub.planName}`}
                      title="Eliminar suscripción"
                      onClick={() => setToDelete(sub)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                    >
                      <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/suscripciones"
        className="mt-3 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-primary-700 hover:text-primary-800"
      >
        Administrar todas las suscripciones
        <i className="ri-arrow-right-line" aria-hidden="true" />
      </Link>

      <Modal
        open={formState.open}
        onClose={() => setFormState({ open: false })}
        title={formState.item ? "Editar suscripción" : "Nueva suscripción"}
        subtitle={`Servicio recurrente para ${customer.company}.`}
        width="lg"
      >
        <SubscriptionForm
          customers={orderedCustomers}
          initial={formState.item}
          author={author}
          onCancel={() => setFormState({ open: false })}
          onSubmit={(subscription) => {
            if (formState.item) {
              updateSubscription(subscription);
            } else {
              addSubscription(subscription);
            }
            setFormState({ open: false });
          }}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar suscripción"
        message={`Se eliminará la suscripción "${toDelete?.planName ?? ""}" de ${customer.company}. Los pagos ya registrados se conservan.`}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) deleteSubscription(toDelete.id);
          setToDelete(null);
        }}
      />
    </Card>
  );
}