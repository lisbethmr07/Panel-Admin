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
import SubscriptionForm from "@/pages/admin/subscriptions/components/SubscriptionForm";
import SubscriptionDetail from "@/pages/admin/subscriptions/components/SubscriptionDetail";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";
import { computeArr, computeMrr, monthlyEquivalent } from "@/lib/nexora/calc";
import { daysUntil, formatDate, money } from "@/lib/nexora/format";
import {
  SUBSCRIPTION_STATUSES,
  billingCycleLabel,
  subscriptionKindLabel,
  subscriptionStatusMeta,
} from "@/lib/nexora/status";
import type { Subscription, SubscriptionKind, SubscriptionStatus } from "@/lib/nexora/types";

export default function SubscriptionsPage() {
  const { data, addSubscription, updateSubscription, deleteSubscription } = useNexora();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"todos" | SubscriptionKind>("todos");
  const [status, setStatus] = useState<"todos" | SubscriptionStatus>("todos");
  const [openForm, setOpenForm] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const session = loadSession();
  const canEdit = canManage(session, "suscripciones");

  const mrr = computeMrr(data.subscriptions);
  const arr = computeArr(data.subscriptions);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.subscriptions
      .filter((sub) => (kind === "todos" ? true : sub.service === kind))
      .filter((sub) => (status === "todos" ? true : sub.status === status))
      .filter((sub) => {
        if (!term) return true;
        const customer = data.customers.find((item) => item.id === sub.customerId);
        return `${customer?.company ?? ""} ${sub.planName} ${sub.notes}`.toLowerCase().includes(term);
      })
      .sort((a, b) => daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal));
  }, [data.subscriptions, data.customers, query, kind, status]);

  const detail = data.subscriptions.find((sub) => sub.id === detailId);

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Recurrencia"
        title="Suscripciones"
        description="Soporte recurrente y acceso a plataformas. Planes mensuales o anuales con renovación y estado."
        actions={
          <Button icon="ri-add-line" onClick={() => setOpenForm(true)}>
            Nueva suscripción
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="MRR" value={money(mrr)} hint="Normalizado a mes" icon="ri-line-chart-line" tone="primary" />
        <StatCard label="ARR" value={money(arr)} hint="MRR × 12" icon="ri-bar-chart-grouped-line" tone="accent" />
        <StatCard
          label="Renovaciones en 30 días"
          value={String(
            data.subscriptions.filter((sub) => {
              const diff = daysUntil(sub.nextRenewal);
              return diff >= 0 && diff <= 30 && (sub.status === "activa" || sub.status === "pendiente");
            }).length,
          )}
          hint="Requieren seguimiento"
          icon="ri-calendar-event-line"
        />
      </div>

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-background-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Buscar por cliente o plan…"
            label="Buscar suscripciones"
          />
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="sub-kind" className="text-[11px] text-foreground-500">
                Servicio
              </label>
              <SelectInput
                id="sub-kind"
                name="kind_filter"
                value={kind}
                className="w-40"
                onChange={(event) => setKind(event.target.value as "todos" | SubscriptionKind)}
              >
                <option value="todos">Todos</option>
                <option value="plataforma">Plataforma</option>
                <option value="soporte">Soporte</option>
              </SelectInput>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="sub-status" className="text-[11px] text-foreground-500">
                Estado
              </label>
              <SelectInput
                id="sub-status"
                name="status_filter"
                value={status}
                className="w-36"
                onChange={(event) => setStatus(event.target.value as "todos" | SubscriptionStatus)}
              >
                <option value="todos">Todos</option>
                {SUBSCRIPTION_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {subscriptionStatusMeta[item].label}
                  </option>
                ))}
              </SelectInput>
            </div>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon="ri-repeat-2-line"
              title="Sin suscripciones que coincidan"
              description="Cambia los filtros o registra una nueva suscripción."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-background-200 text-[11px] uppercase tracking-[0.1em] text-foreground-400">
                    <th className="px-4 py-2.5 font-medium">Cliente / Plan</th>
                    <th className="px-4 py-2.5 font-medium">Servicio</th>
                    <th className="px-4 py-2.5 font-medium">Monto</th>
                    <th className="px-4 py-2.5 font-medium">Mensual</th>
                    <th className="px-4 py-2.5 font-medium">Renovación</th>
                    <th className="px-4 py-2.5 font-medium">Estado</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-200">
                  {rows.map((sub) => {
                    const customer = data.customers.find((item) => item.id === sub.customerId);
                    const diff = daysUntil(sub.nextRenewal);
                    const soon = diff >= 0 && diff <= 30 && sub.status !== "cancelada";
                    return (
                      <tr key={sub.id} className="hover:bg-background-100">
                        <td className="px-4 py-3">
                          <p className="font-medium text-foreground-900">{customer?.company ?? "—"}</p>
                          <p className="text-[11px] text-foreground-500">{sub.planName}</p>
                        </td>
                        <td className="px-4 py-3 text-[12px] text-foreground-600">
                          {subscriptionKindLabel[sub.service]}
                          <span className="block text-[11px] text-foreground-400">
                            {sub.seats} {sub.unitLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[13px] font-medium text-foreground-900">{money(sub.amount)}</p>
                          <p className="text-[11px] text-foreground-400">
                            {sub.seats} × {money(sub.pricePerSeat)} · {billingCycleLabel[sub.billingCycle]}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[13px] text-foreground-700">
                          {money(monthlyEquivalent(sub))}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[12px] ${soon ? "font-medium text-primary-700" : "text-foreground-600"}`}>
                            {formatDate(sub.nextRenewal)}
                          </span>
                          {soon && (
                            <span className="mt-0.5 flex items-center gap-1 text-[10px] text-primary-600">
                              <i className="ri-alarm-line" aria-hidden="true" />
                              {diff === 0 ? "hoy" : `en ${diff} d`}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={subscriptionStatusMeta[sub.status].tone}>
                            {subscriptionStatusMeta[sub.status].label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setDetailId(sub.id)}
                              className="cursor-pointer whitespace-nowrap text-[12px] font-medium text-primary-700 hover:text-primary-800"
                            >
                              Ver detalle
                            </button>
                            {canEdit && (
                              <>
                                <button
                                  type="button"
                                  aria-label={`Editar ${sub.planName}`}
                                  title="Editar suscripción"
                                  onClick={() => setEditing(sub)}
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                                >
                                  <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Eliminar ${sub.planName}`}
                                  title="Eliminar suscripción"
                                  onClick={() => setDeletingId(sub.id)}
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
              {rows.map((sub) => {
                const customer = data.customers.find((item) => item.id === sub.customerId);
                return (
                  <li key={sub.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground-900">
                          {customer?.company ?? "—"}
                        </p>
                        <p className="truncate text-[11px] text-foreground-500">{sub.planName}</p>
                      </div>
                      <Badge tone={subscriptionStatusMeta[sub.status].tone}>
                        {subscriptionStatusMeta[sub.status].label}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-foreground-500">
                      <span>
                        {money(sub.amount)} · {sub.seats} × {money(sub.pricePerSeat)}
                      </span>
                      <span>Renueva {formatDate(sub.nextRenewal)}</span>
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailId(sub.id)}
                        className="flex-1 cursor-pointer rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                      >
                        Ver detalle
                      </button>
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditing(sub)}
                            className="flex-1 cursor-pointer rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingId(sub.id)}
                            className="flex-1 cursor-pointer rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-primary-700"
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
        title="Nueva suscripción"
        subtitle="Registro de demostración guardado en este navegador."
        width="lg"
      >
        <SubscriptionForm
          customers={data.customers}
          author={session?.name ?? "Equipo Nexora"}
          onCancel={() => setOpenForm(false)}
          onSubmit={(subscription: Subscription) => {
            addSubscription(subscription);
            setOpenForm(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar suscripción"
        subtitle={editing ? `Se registra el cambio en el historial de ${editing.planName}.` : ""}
        width="lg"
      >
        {editing && (
          <SubscriptionForm
            customers={data.customers}
            initial={editing}
            author={session?.name ?? "Equipo Nexora"}
            onCancel={() => setEditing(null)}
            onSubmit={(subscription: Subscription) => {
              updateSubscription(subscription);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Eliminar suscripción"
        message="Se eliminará la suscripción del listado y dejará de sumar al MRR. Los pagos ya registrados se conservan."
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteSubscription(deletingId);
          if (deletingId && detailId === deletingId) setDetailId(null);
          setDeletingId(null);
        }}
      />

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetailId(null)}
        title={detail?.planName ?? "Suscripción"}
        subtitle="Detalle, equivalencias e historial de cambios"
        width="lg"
      >
        {detail && (
          <SubscriptionDetail
            subscription={detail}
            customer={data.customers.find((item) => item.id === detail.customerId)}
            canEdit={canEdit}
            onChangeStatus={(nextStatus) => updateSubscription({ ...detail, status: nextStatus })}
            onEdit={() => {
              setEditing(detail);
              setDetailId(null);
            }}
            onDelete={() => setDeletingId(detail.id)}
            onClose={() => setDetailId(null)}
          />
        )}
      </Modal>
    </div>
  );
}