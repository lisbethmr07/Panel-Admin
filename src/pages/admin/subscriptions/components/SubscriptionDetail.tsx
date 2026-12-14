import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import { SelectInput } from "@/components/base/FormField";
import { monthlyEquivalent, annualEquivalent } from "@/lib/nexora/calc";
import { formatDate, money, relativeDay } from "@/lib/nexora/format";
import {
  SUBSCRIPTION_STATUSES,
  billingCycleLabel,
  subscriptionKindLabel,
  subscriptionStatusMeta,
} from "@/lib/nexora/status";
import type { Customer, Subscription, SubscriptionStatus } from "@/lib/nexora/types";

interface SubscriptionDetailProps {
  subscription: Subscription;
  customer?: Customer;
  canEdit?: boolean;
  onChangeStatus: (status: SubscriptionStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function SubscriptionDetail({
  subscription,
  customer,
  canEdit = false,
  onChangeStatus,
  onEdit,
  onDelete,
  onClose,
}: SubscriptionDetailProps) {
  const meta = subscriptionStatusMeta[subscription.status];

  const rows = [
    { label: "Cliente", value: customer?.company ?? "—" },
    { label: "Servicio", value: subscriptionKindLabel[subscription.service] },
    { label: "Plan", value: subscription.planName },
    {
      label: "Usuarios de la cuenta",
      value: `${subscription.seats} ${subscription.unitLabel === "usuarios" ? "usuarios" : subscription.unitLabel}`,
    },
    { label: "Costo por usuario", value: `${money(subscription.pricePerSeat, true)} ${subscription.currency}` },
    { label: "Total", value: `${money(subscription.amount, true)} ${subscription.currency}` },
    { label: "Frecuencia", value: billingCycleLabel[subscription.billingCycle] },
    { label: "Equivalente mensual", value: money(monthlyEquivalent(subscription)) },
    { label: "Equivalente anual", value: money(annualEquivalent(subscription)) },
    { label: "Inicio", value: formatDate(subscription.startDate) },
    {
      label: "Próxima renovación",
      value: `${formatDate(subscription.nextRenewal)} · ${relativeDay(subscription.nextRenewal)}`,
    },
    {
      label: "Cálculo",
      value: `${subscription.seats} × ${money(subscription.pricePerSeat, true)}`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-foreground-400">Estado actual</p>
          <div className="mt-1 flex items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            <span className="text-[11px] text-foreground-500">
              {billingCycleLabel[subscription.billingCycle]}
            </span>
          </div>
        </div>
        <div className="flex items-end gap-2">
          <label htmlFor="detail-status" className="sr-only">
            Cambiar estado
          </label>
          <SelectInput
            id="detail-status"
            name="subscription_status"
            value={subscription.status}
            className="w-36"
            onChange={(event) => onChangeStatus(event.target.value as SubscriptionStatus)}
          >
            {SUBSCRIPTION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {subscriptionStatusMeta[status].label}
              </option>
            ))}
          </SelectInput>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0 border-b border-background-200 pb-2">
            <dt className="text-[10px] uppercase tracking-[0.1em] text-foreground-400">{row.label}</dt>
            <dd className="mt-0.5 truncate text-[13px] text-foreground-800">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
          Historial de cambios
        </p>
        {subscription.changes.length === 0 ? (
          <p className="text-xs text-foreground-400">Sin cambios registrados.</p>
        ) : (
          <ul className="space-y-2.5">
            {subscription.changes.map((change) => (
              <li key={change.id} className="border-l-2 border-accent-300 pl-3">
                <p className="text-[10px] text-foreground-400">
                  {formatDate(change.date)} · {change.author}
                </p>
                <p className="text-[12px] text-foreground-700">{change.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {subscription.notes && (
        <div className="rounded-md bg-background-100 px-3 py-2.5">
          <p className="text-[10px] uppercase tracking-[0.1em] text-foreground-400">Notas</p>
          <p className="mt-1 text-[12px] leading-relaxed text-foreground-700">{subscription.notes}</p>
        </div>
      )}

      <div className="flex flex-col gap-2 border-t border-background-200 pt-4 sm:flex-row sm:justify-end">
        {canEdit && (
          <Button variant="ghost" icon="ri-delete-bin-line" onClick={onDelete}>
            Eliminar
          </Button>
        )}
        {canEdit && (
          <Button variant="secondary" icon="ri-pencil-line" onClick={onEdit}>
            Editar suscripción
          </Button>
        )}
        <Button variant="outline" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
}