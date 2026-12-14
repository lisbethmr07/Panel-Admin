import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import PageHeader from "@/components/base/PageHeader";
import SearchInput from "@/components/base/SearchInput";
import { SelectInput } from "@/components/base/FormField";
import { EmptyState } from "@/components/base/StatCard";
import CustomerWithSubscriptionForm from "@/pages/admin/customers/components/CustomerWithSubscriptionForm";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";
import { customerStatusMeta } from "@/lib/nexora/status";
import { money } from "@/lib/nexora/format";
import { monthlyEquivalent } from "@/lib/nexora/calc";
import type { Customer, CustomerStatus, Subscription } from "@/lib/nexora/types";

export default function CustomersPage() {
  const { data, addCustomer, updateCustomer, deleteCustomer, addSubscription } = useNexora();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"todos" | CustomerStatus>("todos");
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const session = loadSession();
  const canEdit = canManage(session, "clientes");

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.customers
      .filter((customer) => (status === "todos" ? true : customer.status === status))
      .filter((customer) => {
        if (!term) return true;
        const haystack = [
          customer.company,
          customer.industry,
          customer.city,
          ...customer.contacts.map((contact) => `${contact.name} ${contact.email}`),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(term);
      })
      .map((customer) => {
        const subs = data.subscriptions.filter((sub) => sub.customerId === customer.id);
        const activeMrr = subs
          .filter((sub) => sub.status === "activa")
          .reduce((sum, sub) => sum + monthlyEquivalent(sub), 0);
        const primary = customer.contacts.find((contact) => contact.primary) ?? customer.contacts[0];
        return { customer, primary, subsCount: subs.length, activeMrr };
      });
  }, [data.customers, data.subscriptions, query, status]);

  const deleting = data.customers.find((customer) => customer.id === deletingId);

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Relaciones"
        title="Clientes"
        description="Fichas con contactos, servicios contratados, proyectos, suscripciones, pagos e historial de notas."
        actions={
          <Button icon="ri-add-line" onClick={() => setOpenForm(true)}>
            Nuevo cliente
          </Button>
        }
      />

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-background-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Buscar por empresa, contacto o ciudad…"
            label="Buscar clientes"
          />
          <div className="flex items-center gap-2">
            <label htmlFor="customer-status" className="text-[11px] text-foreground-500">
              Estado
            </label>
            <SelectInput
              id="customer-status"
              name="status_filter"
              value={status}
              className="w-36"
              onChange={(event) => setStatus(event.target.value as "todos" | CustomerStatus)}
            >
              <option value="todos">Todos</option>
              <option value="activo">Activos</option>
              <option value="prospecto">Prospectos</option>
              <option value="inactivo">Inactivos</option>
            </SelectInput>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon="ri-building-2-line"
              title="Sin clientes que coincidan"
              description="Ajusta la búsqueda o el filtro de estado, o registra un cliente nuevo."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-background-200 text-[11px] uppercase tracking-[0.1em] text-foreground-400">
                    <th className="px-4 py-2.5 font-medium">Empresa</th>
                    <th className="px-4 py-2.5 font-medium">Contacto principal</th>
                    <th className="px-4 py-2.5 font-medium">Ciudad</th>
                    <th className="px-4 py-2.5 font-medium">Suscripciones</th>
                    <th className="px-4 py-2.5 font-medium">MRR</th>
                    <th className="px-4 py-2.5 font-medium">Estado</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-200">
                  {rows.map(({ customer, primary, subsCount, activeMrr }) => (
                    <tr key={customer.id} className="hover:bg-background-100">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground-900">{customer.company}</p>
                        <p className="text-[11px] text-foreground-500">{customer.industry}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[13px] text-foreground-800">{primary?.name ?? "—"}</p>
                        <p className="text-[11px] text-foreground-500">{primary?.email ?? "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-[13px] text-foreground-600">{customer.city}</td>
                      <td className="px-4 py-3 text-[13px] text-foreground-600">{subsCount}</td>
                      <td className="px-4 py-3 text-[13px] font-medium text-foreground-900">
                        {money(activeMrr)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={customerStatusMeta[customer.status].tone}>
                          {customerStatusMeta[customer.status].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/clientes/${customer.id}`}
                            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-[12px] font-medium text-primary-700 hover:text-primary-800"
                          >
                            Ver ficha
                            <i className="ri-arrow-right-s-line" aria-hidden="true" />
                          </Link>
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                aria-label={`Editar ${customer.company}`}
                                title="Editar cliente"
                                onClick={() => setEditing(customer)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                              >
                                <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Eliminar ${customer.company}`}
                                title="Eliminar cliente"
                                onClick={() => setDeletingId(customer.id)}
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

            <ul className="divide-y divide-background-200 lg:hidden">
              {rows.map(({ customer, primary, activeMrr }) => (
                <li key={customer.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground-900">{customer.company}</p>
                      <p className="truncate text-[11px] text-foreground-500">{customer.industry}</p>
                    </div>
                    <Badge tone={customerStatusMeta[customer.status].tone}>
                      {customerStatusMeta[customer.status].label}
                    </Badge>
                  </div>
                  <p className="mt-2 text-[12px] text-foreground-600">
                    {primary?.name ?? "—"} · {customer.city}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[11px] text-foreground-500">MRR {money(activeMrr)}</span>
                    <Link
                      to={`/clientes/${customer.id}`}
                      className="cursor-pointer whitespace-nowrap text-[12px] font-medium text-primary-700"
                    >
                      Ver ficha
                    </Link>
                  </div>
                  {canEdit && (
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(customer)}
                        className="flex-1 cursor-pointer rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(customer.id)}
                        className="flex-1 cursor-pointer rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-primary-700"
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title="Nuevo cliente"
        subtitle="Crea clientes y agrega suscripciones directamente."
        width="lg"
      >
        <CustomerWithSubscriptionForm
          onCancel={() => setOpenForm(false)}
          onSubmit={(customer, subscriptions) => {
            addCustomer(customer);
            subscriptions.forEach((sub) => addSubscription(sub));
            setOpenForm(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar cliente"
        subtitle="Actualiza los datos generales y el contacto principal."
        width="lg"
      >
        {editing && (
          <CustomerWithSubscriptionForm
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(customer, subscriptions) => {
              updateCustomer(customer);
              subscriptions.forEach((sub) => addSubscription(sub));
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Eliminar cliente"
        message={`Se eliminará la ficha de ${deleting?.company ?? "este cliente"}. Las suscripciones, pagos y proyectos asociados seguirán en la lista, pero quedarán sin cliente.`}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteCustomer(deletingId);
          setDeletingId(null);
        }}
      />
    </div>
  );
}