import PageHeader from "@/components/base/PageHeader";
import StatCard from "@/components/base/StatCard";
import MrrPanel from "@/pages/admin/dashboard/components/MrrPanel";
import { OverduePanel, RenewalPanel } from "@/pages/admin/dashboard/components/AlertPanels";
import DeliveryPanel from "@/pages/admin/dashboard/components/DeliveryPanel";
import { useNexora } from "@/lib/nexora/store";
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

  const mrr = computeMrr(subscriptions);
  const arr = computeArr(subscriptions);
  const activeSubs = countByStatus(subscriptions, "activa");
  const renewals = upcomingRenewals(subscriptions, 30);
  const overdue = overduePayments(payments);
  const overdueTotal = overdue.reduce((sum, item) => sum + item.amount, 0);
  const deliveries = upcomingDeliveries(projects, 45);
  const activeProjects = activeProjectCount(projects);

  const todayLabel = formatDate(TODAY);

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Panel de control"
        title="Resumen de Nexora"
        description={`Cifras consolidadas al ${todayLabel}. Los montos están expresados en dólares estadounidenses.`}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="MRR"
          value={money(mrr)}
          hint="Ingreso recurrente mensual normalizado"
          icon="ri-line-chart-line"
          tone="primary"
        />
        <StatCard
          label="ARR"
          value={money(arr)}
          hint="MRR × 12"
          icon="ri-bar-chart-grouped-line"
          tone="accent"
        />
        <StatCard
          label="Suscripciones activas"
          value={String(activeSubs)}
          hint={`${countByStatus(subscriptions, "pendiente")} pendientes · ${countByStatus(
            subscriptions,
            "vencida",
          )} vencidas`}
          icon="ri-repeat-2-line"
          tone="secondary"
        />
        <StatCard
          label="Pagos vencidos"
          value={String(overdue.length)}
          hint={`${money(overdueTotal)} por cobrar`}
          icon="ri-alert-line"
        />
        <StatCard
          label="Renovaciones próximas"
          value={String(renewals.length)}
          hint="Próximos 30 días"
          icon="ri-calendar-event-line"
        />
        <StatCard
          label="Proyectos activos"
          value={String(activeProjects)}
          hint={`${projects.length} proyectos en total`}
          icon="ri-stack-line"
        />
        <StatCard
          label="Entregas próximas"
          value={String(deliveries.length)}
          hint="Comprometidas en los próximos 45 días"
          icon="ri-calendar-check-line"
        />
        <StatCard
          label="Clientes"
          value={String(customers.length)}
          hint={`${customers.filter((item) => item.status === "activo").length} activos`}
          icon="ri-building-2-line"
        />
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
    </div>
  );
}