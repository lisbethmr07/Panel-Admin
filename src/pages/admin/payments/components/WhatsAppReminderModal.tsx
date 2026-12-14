import { useEffect, useMemo, useState } from "react";
import Button from "@/components/base/Button";
import Modal from "@/components/base/Modal";
import { SelectInput } from "@/components/base/FormField";
import { money } from "@/lib/nexora/format";
import { useNexora } from "@/lib/nexora/store";
import {
  buildReminderDraft,
  isValidWhatsappNumber,
  reminderContact,
  whatsappLink,
} from "@/lib/nexora/whatsapp";
import type { Customer, Payment } from "@/lib/nexora/types";

interface WhatsAppReminderModalProps {
  open: boolean;
  onClose: () => void;
  payment: Payment | null;
  customer?: Customer | null;
}

export default function WhatsAppReminderModal({
  open,
  onClose,
  payment,
  customer,
}: WhatsAppReminderModalProps) {
  const { data } = useNexora();
  const companyName =
    (data.quoteTemplates.find((item) => item.isDefault) ?? data.quoteTemplates[0])?.companyName ?? "Nexora Digital";
  const contacts = useMemo(
    () => (customer?.contacts ?? []).filter((contact) => isValidWhatsappNumber(contact.phone)),
    [customer],
  );
  const [contactId, setContactId] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !payment) return;
    const preferred = reminderContact(customer);
    setContactId(preferred?.id ?? "");
    setCopied(false);
    setMessage(buildReminderDraft({ payment, customer, contact: preferred, companyName }).body);
  }, [open, payment, customer, companyName]);

  const contact = contacts.find((item) => item.id === contactId) ?? null;

  const handleContactChange = (nextId: string) => {
    setContactId(nextId);
    setCopied(false);
    if (!payment) return;
    const nextContact = contacts.find((item) => item.id === nextId) ?? null;
    setMessage(buildReminderDraft({ payment, customer, contact: nextContact, companyName }).body);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleOpenWhatsApp = () => {
    if (!contact) return;
    window.open(whatsappLink(contact.phone, message), "_blank", "noopener,noreferrer");
  };

  return (
    <Modal
      open={open && Boolean(payment)}
      onClose={onClose}
      title="Recordatorio por WhatsApp"
      subtitle={payment ? `${payment.concept} · ${money(payment.amount)} ${payment.currency}` : ""}
      width="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="secondary" icon="ri-file-copy-line" onClick={handleCopy} disabled={!message}>
            {copied ? "Copiado" : "Copiar mensaje"}
          </Button>
          <Button icon="ri-whatsapp-line" onClick={handleOpenWhatsApp} disabled={!contact}>
            Abrir WhatsApp
          </Button>
        </>
      }
    >
      {payment && (
        <div className="space-y-4">
          <div className="rounded-md border border-accent-300 bg-accent-50 px-3 py-2.5 text-[11px] leading-relaxed text-accent-950">
            <p className="flex items-start gap-2">
              <i className="ri-information-line mt-0.5" aria-hidden="true" />
              <span>
                Se abrirá WhatsApp con el mensaje ya escrito. Solo tienes que revisarlo y pulsar enviar desde
                tu teléfono o WhatsApp Web.
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="wa-contact" className="mb-1.5 block text-[11px] font-medium text-foreground-600">
                Enviar a
              </label>
              {contacts.length > 0 ? (
                <SelectInput
                  id="wa-contact"
                  name="whatsapp_contact"
                  value={contactId}
                  onChange={(event) => handleContactChange(event.target.value)}
                >
                  {contacts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {item.phone}
                    </option>
                  ))}
                </SelectInput>
              ) : (
                <p className="rounded-md border border-background-300 bg-background-100 px-3 py-2 text-[12px] text-foreground-500">
                  Este cliente no tiene teléfono registrado.
                </p>
              )}
            </div>
            <div className="min-w-0">
              <p className="mb-1.5 text-[11px] font-medium text-foreground-600">Cliente</p>
              <p className="rounded-md border border-background-200 bg-background-100 px-3 py-2 text-[13px] text-foreground-800">
                {customer?.company ?? "Sin cliente"}
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="wa-message" className="text-[11px] font-medium text-foreground-600">
                Mensaje
              </label>
              <span className="text-[10px] text-foreground-400">Puedes editarlo antes de enviar</span>
            </div>
            <textarea
              id="wa-message"
              name="whatsapp_message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={11}
              maxLength={1200}
              className="w-full rounded-md border border-background-300 bg-background-50 px-3 py-2.5 text-[13px] leading-relaxed text-foreground-900 outline-none transition-colors focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
            />
          </div>
        </div>
      )}
    </Modal>
  );
}