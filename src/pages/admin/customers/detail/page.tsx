import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card, { CardHeader } from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import { Field, FormError, TextArea } from "@/components/base/FormField";
import { EmptyState } from "@/components/base/StatCard";
import CustomerForm from "@/pages/admin/customers/components/CustomerForm";
import ContactForm from "@/pages/admin/customers/components/ContactForm";
import CustomerSubscriptionsCard from "@/pages/admin/customers/detail/components/CustomerSubscriptionsCard";
import CustomerQuotesCard from "@/pages/admin/customers/detail/components/CustomerQuotesCard";
import CustomerPaymentsCard from "@/pages/admin/customers/detail/components/CustomerPaymentsCard";
import CustomerProjectsCard from "@/pages/admin/customers/detail/components/CustomerProjectsCard";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";
import { customerStatusMeta } from "@/lib/nexora/status";
import { formatDate, money } from "@/lib/nexora/format";
import { monthlyEquivalent } from "@/lib/nexora/calc";
import type { Contact } from "@/lib/nexora/types";

export default function CustomerDetailPage() {
  const { id = "" } = useParams();
  const {
    data,
    updateCustomer,
    deleteCustomer,
    upsertContact,
    deleteContact,
    addCustomerNote,
    deleteCustomerNote,
  } = useNexora();
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [contactModal, setContactModal] = useState<{ open: boolean; contact?: Contact }>({ open: false });
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const session = loadSession();
  const author = session?.name ?? "Equipo Nexora";
  const canEdit = canManage(session, "clientes");
  const navigate = useNavigate();

  const customer = data.customers.find((item) => item.id === id);

  if (!customer) {
    return (
      <Card className="text-center">
        <EmptyState
          icon="ri-user-unfollow-line"
          title="Cliente no encontrado"
          description="El cliente que buscas no existe o fue eliminado de los datos de demostración."
        />
        <Link to="/clientes" className="mt-4 inline-block">
          <Button variant="outline" icon="ri-arrow-left-line">
            Volver a clientes
          </Button>
        </Link>
      </Card>
    );
  }

  const subscriptions = data.subscriptions.filter((item) => item.customerId === customer.id);
  const projects = data.projects.filter((item) => item.customerId === customer.id);
  const mrr = subscriptions
    .filter((item) => item.status === "activa")
    .reduce((sum, item) => sum + monthlyEquivalent(item), 0);

  const handleAddNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!note.trim()) {
      setNoteError("Escribe una nota antes de guardar.");
      return;
    }
    addCustomerNote(customer.id, note.trim(), author);
    setNote("");
    setNoteError("");
  };

  return (
    <div className="animate-rise">
      <Link
        to="/clientes"
        className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-medium text-foreground-500 hover:text-foreground-800"
      >
        <i className="ri-arrow-left-line" aria-hidden="true" />
        Clientes
      </Link>

      <div className="mb-5 flex flex-col gap-4 rounded-lg border border-background-200 bg-background-50 p-4 md:flex-row md:items-start md:justify-between md:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-xl font-semibold text-foreground-950 md:text-2xl">
              {customer.company}
            </h1>
            <Badge tone={customerStatusMeta[customer.status].tone}>
              {customerStatusMeta[customer.status].label}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-foreground-500">{customer.industry}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-foreground-500">
            <span className="flex items-center gap-1">
              <i className="ri-map-pin-line" aria-hidden="true" />
              {customer.city}, {customer.country}
            </span>
            <span className="flex items-center gap-1">
              <i className="ri-file-list-3-line" aria-hidden="true" />
              NIT {customer.taxId}
            </span>
            <span className="flex items-center gap-1">
              <i className="ri-calendar-line" aria-hidden="true" />
              Cliente desde {formatDate(customer.since)}
            </span>
          </div>
          {canEdit && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" icon="ri-pencil-line" onClick={() => setEditOpen(true)}>
                Editar ficha
              </Button>
              <Button size="sm" variant="ghost" icon="ri-add-line" onClick={() => setContactModal({ open: true })}>
                Agregar contacto
              </Button>
              <Button size="sm" variant="ghost" icon="ri-delete-bin-line" onClick={() => setDeleteOpen(true)}>
                Eliminar
              </Button>
            </div>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <div className="rounded-md border border-background-200 bg-background-100 px-3 py-2 text-center">
            <p className="text-[10px] uppercase tracking-[0.1em] text-foreground-400">MRR</p>
            <p className="mt-0.5 text-sm font-semibold text-foreground-900">{money(mrr)}</p>
          </div>
          <div className="rounded-md border border-background-200 bg-background-100 px-3 py-2 text-center">
            <p className="text-[10px] uppercase tracking-[0.1em] text-foreground-400">Proyectos</p>
            <p className="mt-0.5 text-sm font-semibold text-foreground-900">{projects.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card>
            <CardHeader title="Contactos" subtitle={`${customer.contacts.length} personas registradas`} />
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {customer.contacts.map((contact) => (
                <li key={contact.id} className="rounded-md border border-background-200 bg-background-100 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-medium text-foreground-900">{contact.name}</p>
                    <div className="flex items-center gap-1">
                      {contact.primary && <Badge tone="info">Principal</Badge>}
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            aria-label={`Editar ${contact.name}`}
                            title="Editar contacto"
                            onClick={() => setContactModal({ open: true, contact })}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                          >
                            <i className="ri-pencil-line text-[13px]" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Eliminar ${contact.name}`}
                            title="Eliminar contacto"
                            onClick={() => setContactToDelete(contact)}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                          >
                            <i className="ri-delete-bin-line text-[13px]" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="mt-0.5 text-[11px] text-foreground-500">{contact.role}</p>
                  <p className="mt-2 flex items-center gap-1 truncate text-[11px] text-foreground-600">
                    <i className="ri-mail-line" aria-hidden="true" />
                    {contact.email}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-foreground-600">
                    <i className="ri-phone-line" aria-hidden="true" />
                    {contact.phone}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
                  Servicios contratados
                </p>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setEditOpen(true)}
                    className="cursor-pointer whitespace-nowrap text-[11px] font-medium text-primary-700 hover:text-primary-800"
                  >
                    Editar servicios
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {customer.services.length > 0 ? (
                  customer.services.map((service) => (
                    <span
                      key={service}
                      className="rounded-full border border-secondary-200 bg-secondary-50 px-2.5 py-1 text-[11px] text-secondary-900"
                    >
                      {service}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-foreground-400">Sin servicios registrados.</span>
                )}
              </div>
            </div>
          </Card>

          <CustomerSubscriptionsCard customer={customer} canEdit={canEdit} author={author} />
          <CustomerQuotesCard customer={customer} canEdit={canEdit} />
          <CustomerProjectsCard customer={customer} canEdit={canEdit} />
        </div>

        <div className="space-y-4">
          <CustomerPaymentsCard customer={customer} canEdit={canEdit} />

          <Card>
            <CardHeader title="Historial de notas" subtitle="Seguimiento interno del equipo" />
            <ul className="mb-4 space-y-3">
              {customer.notes.length === 0 && (
                <li className="text-xs text-foreground-400">Aún no hay notas para este cliente.</li>
              )}
              {customer.notes.map((item) => (
                <li key={item.id} className="flex items-start gap-2 border-l-2 border-primary-200 pl-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-foreground-400">
                      {formatDate(item.date)} · {item.author}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-foreground-700">{item.body}</p>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      aria-label="Eliminar nota"
                      title="Eliminar nota"
                      onClick={() => deleteCustomerNote(customer.id, item.id)}
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-foreground-400 hover:bg-primary-100 hover:text-primary-800"
                    >
                      <i className="ri-delete-bin-line text-[13px]" aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddNote} className="space-y-2.5" noValidate>
              <Field label="Nueva nota" htmlFor="customer-note" error={noteError}>
                <TextArea
                  id="customer-note"
                  name="note"
                  maxLength={500}
                  value={note}
                  hasError={Boolean(noteError)}
                  placeholder="Ej. Confirmó renovación por 12 meses…"
                  onChange={(event) => {
                    setNote(event.target.value);
                    if (noteError) setNoteError("");
                  }}
                />
              </Field>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-foreground-400">{note.length}/500</span>
                <Button type="submit" size="sm" icon="ri-add-line">
                  Agregar nota
                </Button>
              </div>
              {noteError && <FormError message={noteError} />}
            </form>
          </Card>
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Editar cliente"
        subtitle="Datos generales, servicios y contacto principal."
        width="lg"
      >
        <CustomerForm
          initial={customer}
          onCancel={() => setEditOpen(false)}
          onSubmit={(next) => {
            updateCustomer(next);
            setEditOpen(false);
          }}
        />
      </Modal>

      <Modal
        open={contactModal.open}
        onClose={() => setContactModal({ open: false })}
        title={contactModal.contact ? "Editar contacto" : "Agregar contacto"}
        subtitle="Personas de contacto asociadas a esta empresa."
        width="lg"
      >
        <ContactForm
          initial={contactModal.contact}
          onCancel={() => setContactModal({ open: false })}
          onSubmit={(contact) => {
            upsertContact(customer.id, contact);
            setContactModal({ open: false });
          }}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(contactToDelete)}
        title="Eliminar contacto"
        message={`Se eliminará a ${contactToDelete?.name ?? "este contacto"} de la ficha del cliente.`}
        onCancel={() => setContactToDelete(null)}
        onConfirm={() => {
          if (contactToDelete) deleteContact(customer.id, contactToDelete.id);
          setContactToDelete(null);
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Eliminar cliente"
        message={`Se eliminará la ficha de ${customer.company}. Sus suscripciones, pagos y proyectos seguirán existiendo, pero sin cliente asociado.`}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteCustomer(customer.id);
          setDeleteOpen(false);
          navigate("/clientes");
        }}
      />
    </div>
  );
}