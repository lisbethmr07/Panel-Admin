import { useState } from "react";
import PageHeader from "@/components/base/PageHeader";
import StatCard from "@/components/base/StatCard";
import MrrPanel from "@/pages/admin/dashboard/components/MrrPanel";
import { OverduePanel, RenewalPanel } from "@/pages/admin/dashboard/components/AlertPanels";
import DeliveryPanel from "@/pages/admin/dashboard/components/DeliveryPanel";
import RevenueOverview from "@/pages/admin/dashboard/components/RevenueOverview";
import DashboardEditor from "@/pages/admin/dashboard/components/DashboardEditor";
import { useNexora } from "@/lib/nexora/store";
import { useDashboardSettings } from "@/pages/admin/dashboard/useDashboardSettings";
import {
  activeProjectCount,
  computeArr,
  computeMrr,
  countByStatus,
  overduePayments,
  upcomingDeliveries,
  upcomingRenewals,
} from "@/lib/nexora/calc";
import { formatDate, money, TODAY } from "@/lib/nexora/format";
import { loadSession } from "@/lib/nexora/session";
import { ticketPriorityMeta, ticketStatusMeta } from "@/lib/nexora/status";
import Card, { CardHeader } from "@/components/base/Card";
import Badge from "@/components/base/Badge";

export default function DashboardPage() {
  const { data } = useNexora();
  const session = loadSession();

  if (session?.role === "soporte") {
    return <SupportDashboard />;
  }

  return <FullDashboard />;
}

function SupportDashboard() {
  const { data } = useNexora();
  const pending = data.tickets.filter(
    (ticket) => ticket.status === "abierto" || ticket.status === "en_progreso",
  );

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Panel de control"
        title="Resumen de soporte"
        description="Tu perfil está enfocado en la atención de tickets y la lectura de clientes. Las cifras financieras están restringidas."
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Abiertos"
          value={String(data.tickets.filter((ticket) => ticket.status === "abierto").length)}
          hint="Sin tomar todavía"
          icon="ri-mail-unread-line"
          tone="accent"
        />
        <StatCard
          label="En progreso"
          value={String(data.tickets.filter((ticket) => ticket.status === "en_progreso").length)}
          hint="Con trabajo en curso"
          icon="ri-loader-4-line"
          tone="secondary"
        />
        <StatCard
          label="Esperando cliente"
          value={String(data.tickets.filter((ticket) => ticket.status === "esperando_cliente").length)}
          hint="Pendientes de respuesta"
          icon="ri-time-line"
        />
        <StatCard
          label="Clientes"
          value={String(data.customers.length)}
          hint="Para asociar tickets"
          icon="ri-building-2-line"
          tone="primary"
        />
      </div>
      <div className="mt-4">
        <Card>
          <CardHeader title="Tickets por atender" subtitle="Solicitudes abiertas o en progreso" />
          <ul className="divide-y divide-background-200">
            {pending.map((ticket) => {
              const customer = data.customers.find((entry) => entry.id === ticket.customerId);
              return (
                <li key={ticket.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-foreground-900">{ticket.subject}</p>
                    <p className="text-[11px] text-foreground-500">
                      {ticket.code} · {customer?.company ?? "Sin cliente"} · {ticket.assignee}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge tone={ticketPriorityMeta[ticket.priority].tone}>
                      {ticketPriorityMeta[ticket.priority].label}
                    </Badge>
                    <Badge tone={ticketStatusMeta[ticket.status].tone}>
                      {ticketStatusMeta[ticket.status].label}
                    </Badge>
                  </div>
                </li>
              );
            })}
            {pending.length === 0 && (
              <li className="py-4 text-xs text-foreground-400">No hay tickets pendientes de atención.</li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function FullDashboard() {
  const { data } = useNexora();
  const { subscriptions, payments, projects, customers } = data;
  const {
    settings,
    toggleEditMode,
    updateTitle,
    updateDescription,
    toggleStatCardVisibility,
    updateStatCardColor,
    resetSettings,
  } = useDashboardSettings();

  const mrr = computeMrr(subscriptions);
  const arr = computeArr(subscriptions);
  const activeSubs = countByStatus(subscriptions, "activa");
  const renewals = upcomingRenewals(subscriptions, 30);
  const overdue = overduePayments(payments);
  const overdueTotal = overdue.reduce((sum, item) => sum + item.amount, 0);
  const deliveries = upcomingDeliveries(projects, 45);
  const activeProjects = activeProjectCount(projects);

  const todayLabel = formatDate(TODAY);

  const statCardsData = [
    {
      id: "mrr",
      label: "MRR",
      value: money(mrr),
      hint: "Ingreso recurrente mensual normalizado",
      icon: "ri-line-chart-line",
      defaultTone: "primary",
    },
    {
      id: "arr",
      label: "ARR",
      value: money(arr),
      hint: "MRR × 12",
      icon: "ri-bar-chart-grouped-line",
      defaultTone: "accent",
    },
    {
      id: "active-subs",
      label: "Suscripciones activas",
      value: String(activeSubs),
      hint: `${countByStatus(subscriptions, "pendiente")} pendientes · ${countByStatus(subscriptions, "vencida")} vencidas`,
      icon: "ri-repeat-2-line",
      defaultTone: "secondary",
    },
    {
      id: "overdue",
      label: "Pagos vencidos",
      value: String(overdue.length),
      hint: `${money(overdueTotal)} por cobrar`,
      icon: "ri-alert-line",
      defaultTone: "default",
    },
    {
      id: "renewals",
      label: "Renovaciones próximas",
      value: String(renewals.length),
      hint: "Próximos 30 días",
      icon: "ri-calendar-event-line",
      defaultTone: "default",
    },
    {
      id: "projects",
      label: "Proyectos activos",
      value: String(activeProjects),
      hint: `${projects.length} proyectos en total`,
      icon: "ri-stack-line",
      defaultTone: "default",
    },
    {
      id: "deliveries",
      label: "Entregas próximas",
      value: String(deliveries.length),
      hint: "Comprometidas en los próximos 45 días",
      icon: "ri-calendar-check-line",
      defaultTone: "default",
    },
    {
      id: "customers",
      label: "Clientes",
      value: String(customers.length),
      hint: `${customers.filter((item) => item.status === "activo").length} activos`,
      icon: "ri-building-2-line",
      defaultTone: "default",
    },
  ];

  return (
    <div className="animate-rise">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-foreground-900">{settings.title}</h1>
            {settings.editMode && (
              <input
                type="text"
                value={settings.title}
                onChange={(e) => updateTitle(e.target.value)}
                className="ml-2 px-2 py-1 border border-primary-300 rounded bg-primary-50 text-foreground-900 text-sm"
              />
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-foreground-500">{settings.description}</p>
            {settings.editMode && (
              <input
                type="text"
                value={settings.description}
                onChange={(e) => updateDescription(e.target.value)}
                className="ml-2 px-2 py-1 border border-primary-300 rounded bg-primary-50 text-foreground-900 text-sm"
              />
            )}
          </div>
        </div>
        <button
          onClick={toggleEditMode}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 text-background-50 hover:bg-primary-700 transition font-medium"
        >
          <i className={`ri-${settings.editMode ? "close" : "edit"}-line`}></i>
          {settings.editMode ? "Listo" : "Editar"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCardsData.map((card) => {
          const setting = settings.statCards.find((s) => s.id === card.id);
          if (!setting?.visible) return null;

          return (
            <div
              key={card.id}
              className={settings.editMode ? "relative group" : ""}
            >
              <StatCard
                label={card.label}
                value={card.value}
                hint={card.hint}
                icon={card.icon}
                tone={
                  (setting?.color as any) ||
                  (card.defaultTone as any)
                }
              />
              {settings.editMode && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition flex gap-1">
                  <button
                    onClick={() => toggleStatCardVisibility(card.id)}
                    className="bg-red-500 hover:bg-red-600 text-white p-1 rounded text-xs"
                    title="Ocultar"
                  >
                    <i className="ri-eye-off-line"></i>
                  </button>
                  <select
                    value={setting?.color || "default"}
                    onChange={(e) =>
                      updateStatCardColor(
                        card.id,
                        e.target.value as any
                      )
                    }
                    className="bg-primary-500 hover:bg-primary-600 text-white p-1 rounded text-xs"
                  >
                    <option value="primary">Primario</option>
                    <option value="secondary">Secundario</option>
                    <option value="accent">Acentuado</option>
                    <option value="default">Default</option>
                  </select>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MrrPanel subscriptions={subscriptions} customers={customers} />
        </div>
        <RenewalPanel subscriptions={renewals} payments={payments} customers={customers} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <OverduePanel subscriptions={subscriptions} payments={overdue} customers={customers} />
        <DeliveryPanel
          projects={projects.filter((item) => item.status !== "completado").slice(0, 5)}
          customers={customers}
        />
      </div>

      <div className="mt-6 border-t pt-6">
        <h2 className="text-2xl font-bold text-foreground-900 mb-4">
          <i className="ri-money-dollar-circle-line mr-2"></i>Análisis de Ingresos
        </h2>
        <RevenueOverview payments={payments} />
      </div>

      <DashboardEditor
        settings={settings}
        onTitleChange={updateTitle}
        onDescriptionChange={updateDescription}
        onToggleEditMode={toggleEditMode}
        onToggleStatCard={toggleStatCardVisibility}
        onChangeStatCardColor={updateStatCardColor}
        onReset={resetSettings}
      />
    </div>
  );
}