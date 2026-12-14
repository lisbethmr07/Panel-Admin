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
import TicketForm from "@/pages/admin/support/components/TicketForm";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";
import { formatDate, money, slugId, TODAY } from "@/lib/nexora/format";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  ticketChannelLabel,
  ticketCoverageMeta,
  ticketPriorityMeta,
  ticketStatusMeta,
} from "@/lib/nexora/status";
import type { Payment, SupportPriority, SupportStatus, SupportTicket } from "@/lib/nexora/types";

const CLOSED_STATUSES: SupportStatus[] = ["resuelto", "cerrado"];

export default function SupportPage() {
  const { data, registerTicket, editTicket, setTicketStatus, deleteTicket } = useNexora();
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState<"todas" | SupportPriority>("todas");
  const [status, setStatus] = useState<"todos" | SupportStatus>("todos");
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<SupportTicket | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const session = loadSession();
  const canEdit = canManage(session, "soporte");

  const pendingOneTime = data.tickets
    .filter((ticket) => ticket.coverage === "puntual")
    .reduce((sum, ticket) => {
      const payment = data.payments.find((entry) => entry.id === ticket.paymentId);
      if (payment) return payment.status === "pagado" ? sum : sum + payment.amount;
      return sum + ticket.coverageAmount;
    }, 0);

  const buildPayment = (ticket: SupportTicket): Payment => ({
    id: slugId("pay"),
    customerId: ticket.customerId ?? "",
    concept: `Soporte puntual · ${ticket.code} · ${ticket.subject}`,
    amount: ticket.coverageAmount,
    currency: "USD",
    date: ticket.openedAt,
    periodStart: ticket.openedAt,
    periodEnd: "",
    status: "pendiente",
    reference: ticket.code,
    processorUrl: "",
  });

  const counts = {
    abiertos: data.tickets.filter((ticket) => ticket.status === "abierto").length,
    enProgreso: data.tickets.filter((ticket) => ticket.status === "en_progreso").length,
    esperando: data.tickets.filter((ticket) => ticket.status === "esperando_cliente").length,
    resueltos: data.tickets.filter((ticket) => CLOSED_STATUSES.includes(ticket.status)).length,
  };

  const nextCode = useMemo(() => {
    const numbers = data.tickets
      .map((ticket) => Number(ticket.code.replace(/\D/g, "")))
      .filter((value) => Number.isFinite(value) && value > 0);
    const last = numbers.length > 0 ? Math.max(...numbers) : 1040;
    return `SP-${last + 1}`;
  }, [data.tickets]);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.tickets
      .filter((ticket) => (priority === "todas" ? true : ticket.priority === priority))
      .filter((ticket) => (status === "todos" ? true : ticket.status === status))
      .filter((ticket) => {
        if (!term) return true;
        const customer = data.customers.find((entry) => entry.id === ticket.customerId);
        return `${ticket.code} ${ticket.subject} ${ticket.assignee} ${customer?.company ?? ""}`
          .toLowerCase()
          .includes(term);
      });
  }, [data.tickets, data.customers, query, priority, status]);

  const isOverdue = (ticket: SupportTicket) =>
    Boolean(ticket.dueDate) && ticket.dueDate < TODAY && !CLOSED_STATUSES.includes(ticket.status);

  const customerName = (id?: string) => data.customers.find((entry) => entry.id === id)?.company ?? "Sin cliente";

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Atención al cliente"
        title="Soporte"
        description="Tickets de soporte con su prioridad, responsable y compromiso de respuesta. Aquí se da seguimiento; la atención al cliente ocurre por fuera de este panel."
        actions={
          <Button icon="ri-add-line" onClick={() => setOpenForm(true)}>
            Nuevo ticket
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Abiertos" value={String(counts.abiertos)} hint="Sin tomar todavía" icon="ri-mail-unread-line" tone="accent" />
        <StatCard label="En progreso" value={String(counts.enProgreso)} hint="Con trabajo en curso" icon="ri-loader-4-line" tone="secondary" />
        <StatCard
          label="Esperando cliente"
          value={String(counts.esperando)}
          hint="Pendientes de respuesta del cliente"
          icon="ri-time-line"
        />
        <StatCard
          label="Resueltos y cerrados"
          value={String(counts.resueltos)}
          hint="Historial del período"
          icon="ri-checkbox-circle-line"
          tone="primary"
        />
        <StatCard
          label="Soporte puntual por cobrar"
          value={money(pendingOneTime)}
          hint="Cobros únicos pendientes"
          icon="ri-hand-coin-line"
        />
      </div>

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-background-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Buscar por folio, asunto, cliente o responsable…"
            label="Buscar tickets"
          />
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="ticket-priority" className="text-[11px] text-foreground-500">
                Prioridad
              </label>
              <SelectInput
                id="ticket-priority"
                name="priority_filter"
                value={priority}
                className="w-32"
                onChange={(event) => setPriority(event.target.value as "todas" | SupportPriority)}
              >
                <option value="todas">Todas</option>
                {TICKET_PRIORITIES.map((item) => (
                  <option key={item} value={item}>
                    {ticketPriorityMeta[item].label}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="ticket-status" className="text-[11px] text-foreground-500">
                Estado
              </label>
              <SelectInput
                id="ticket-status"
                name="status_filter"
                value={status}
                className="w-44"
                onChange={(event) => setStatus(event.target.value as "todos" | SupportStatus)}
              >
                <option value="todos">Todos</option>
                {TICKET_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {ticketStatusMeta[item].label}
                  </option>
                ))}
              </SelectInput>
            </div>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon="ri-customer-service-2-line"
              title="Sin tickets que coincidan"
              description="Cambia los filtros o registra un nuevo ticket de soporte."
            />
          </div>
        ) : (
          <>
            {/* Tabla en escritorio */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100 text-[10px] uppercase tracking-[0.1em] text-foreground-500">
                    <th className="px-4 py-2.5 font-semibold">Ticket</th>
                    <th className="px-3 py-2.5 font-semibold">Cliente</th>
                    <th className="px-3 py-2.5 font-semibold">Cobertura</th>
                    <th className="px-3 py-2.5 font-semibold">Prioridad</th>
                    <th className="px-3 py-2.5 font-semibold">Responsable</th>
                    <th className="px-3 py-2.5 font-semibold">Compromiso</th>
                    <th className="px-3 py-2.5 font-semibold">Estado</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-200">
                  {rows.map((ticket) => (
                    <tr key={ticket.id} className="align-top hover:bg-background-100/70">
                      <td className="max-w-[300px] px-4 py-3">
                        <p className="text-[11px] font-medium text-foreground-400">{ticket.code}</p>
                        <p className="mt-0.5 text-[13px] font-semibold leading-snug text-foreground-950">
                          {ticket.subject}
                        </p>
                        <p className="mt-1 line-clamp-1 text-[11px] text-foreground-500">
                          {ticketChannelLabel[ticket.channel]} · {formatDate(ticket.openedAt)}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-[12px] text-foreground-700">{customerName(ticket.customerId)}</td>
                      <td className="px-3 py-3">
                        <Badge tone={ticketCoverageMeta[ticket.coverage].tone}>
                          {ticketCoverageMeta[ticket.coverage].label}
                        </Badge>
                        {ticket.coverage === "puntual" && ticket.coverageAmount > 0 && (
                          <p className="mt-1 text-[11px] font-semibold text-foreground-700">
                            {money(ticket.coverageAmount)}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={ticketPriorityMeta[ticket.priority].tone}>
                          {ticketPriorityMeta[ticket.priority].label}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-[12px] text-foreground-700">{ticket.assignee}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`text-[12px] ${
                            isOverdue(ticket) ? "font-semibold text-primary-700" : "text-foreground-600"
                          }`}
                        >
                          {ticket.dueDate ? formatDate(ticket.dueDate) : "Sin fecha"}
                        </span>
                        {isOverdue(ticket) && (
                          <span className="mt-1 flex items-center gap-1 text-[10px] font-medium text-primary-700">
                            <i className="ri-alarm-warning-line" aria-hidden="true" />
                            Vencido
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={ticketStatusMeta[ticket.status].tone}>
                          {ticketStatusMeta[ticket.status].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {!CLOSED_STATUSES.includes(ticket.status) ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              icon="ri-check-line"
                              onClick={() => setTicketStatus(ticket.id, "resuelto")}
                            >
                              Resolver
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              icon="ri-arrow-go-back-line"
                              onClick={() => setTicketStatus(ticket.id, "abierto")}
                            >
                              Reabrir
                            </Button>
                          )}
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                aria-label={`Editar ${ticket.code}`}
                                title="Editar ticket"
                                onClick={() => setEditing(ticket)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                              >
                                <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Eliminar ${ticket.code}`}
                                title="Eliminar ticket"
                                onClick={() => setDeletingId(ticket.id)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                              >
                                <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tarjetas en pantallas pequeñas */}
            <ul className="divide-y divide-background-200 md:hidden">
              {rows.map((ticket) => (
                <li key={ticket.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-foreground-400">{ticket.code}</p>
                      <p className="mt-0.5 text-[13px] font-semibold leading-snug text-foreground-950">
                        {ticket.subject}
                      </p>
                    </div>
                    <Badge tone={ticketStatusMeta[ticket.status].tone}>
                      {ticketStatusMeta[ticket.status].label}
                    </Badge>
                  </div>
                  <p className="mt-2 text-[11px] text-foreground-500">
                    {customerName(ticket.customerId)} · {ticket.assignee}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone={ticketCoverageMeta[ticket.coverage].tone}>
                      {ticketCoverageMeta[ticket.coverage].label}
                    </Badge>
                    <Badge tone={ticketPriorityMeta[ticket.priority].tone}>
                      {ticketPriorityMeta[ticket.priority].label}
                    </Badge>
                    <span
                      className={`text-[11px] ${
                        isOverdue(ticket) ? "font-semibold text-primary-700" : "text-foreground-500"
                      }`}
                    >
                      {ticket.dueDate ? `Compromiso ${formatDate(ticket.dueDate)}` : "Sin compromiso"}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-foreground-600">
                    {ticket.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {!CLOSED_STATUSES.includes(ticket.status) ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon="ri-check-line"
                        onClick={() => setTicketStatus(ticket.id, "resuelto")}
                      >
                        Resolver
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon="ri-arrow-go-back-line"
                        onClick={() => setTicketStatus(ticket.id, "abierto")}
                      >
                        Reabrir
                      </Button>
                    )}
                    {canEdit && (
                      <span className="ml-auto flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Editar ${ticket.code}`}
                          title="Editar ticket"
                          onClick={() => setEditing(ticket)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                        >
                          <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar ${ticket.code}`}
                          title="Eliminar ticket"
                          onClick={() => setDeletingId(ticket.id)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                        >
                          <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                        </button>
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title="Nuevo ticket de soporte"
        subtitle="Se guarda como registro de demostración en este navegador."
        width="lg"
      >
        <TicketForm
          customers={data.customers}
          nextCode={nextCode}
          defaultAssignee={session?.name ?? "Sofía Vargas"}
          onCancel={() => setOpenForm(false)}
          onSubmit={(ticket: SupportTicket) => {
            if (ticket.coverage === "puntual" && ticket.coverageAmount > 0 && ticket.customerId) {
              const payment = buildPayment(ticket);
              registerTicket({ ...ticket, paymentId: payment.id }, payment);
            } else {
              registerTicket(ticket);
            }
            setOpenForm(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar ticket de soporte"
        subtitle="Actualiza estado, prioridad, responsable o la nota de resolución."
        width="lg"
      >
        {editing && (
          <TicketForm
            customers={data.customers}
            nextCode={editing.code}
            defaultAssignee={editing.assignee}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(ticket: SupportTicket) => {
              if (ticket.coverage === "puntual" && ticket.coverageAmount > 0 && ticket.customerId && !ticket.paymentId) {
                const payment = buildPayment(ticket);
                editTicket({ ...ticket, paymentId: payment.id }, payment);
              } else if (ticket.coverage === "incluido" && ticket.paymentId) {
                editTicket({ ...ticket, paymentId: undefined, coverageAmount: 0 }, undefined, ticket.paymentId);
              } else {
                editTicket(ticket);
              }
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Eliminar ticket de soporte"
        message="Se eliminará el ticket del tablero junto con su historial. Esta acción no se puede deshacer."
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteTicket(deletingId);
          setDeletingId(null);
        }}
      />
    </div>
  );
}