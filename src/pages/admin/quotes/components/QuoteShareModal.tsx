import { useEffect, useMemo, useState } from "react";
import Button from "@/components/base/Button";
import { Field, FormError, TextArea, TextInput } from "@/components/base/FormField";
import Modal from "@/components/base/Modal";
import { buildQuoteMailtoUrl, buildQuoteShareMail } from "@/lib/nexora/quoteShare";
import { downloadQuotePdf, quotePdfFileName } from "@/lib/nexora/quotePdf";
import type { Customer, Quote, QuoteTemplate } from "@/lib/nexora/types";

interface QuoteShareModalProps {
  open: boolean;
  quote: Quote;
  customer?: Customer;
  template?: QuoteTemplate;
  onClose: () => void;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function QuoteShareModal({ open, quote, customer, template, onClose }: QuoteShareModalProps) {
  const defaults = useMemo(
    () => buildQuoteShareMail({ quote, customer, template }),
    [quote, customer, template],
  );

  const [form, setForm] = useState(defaults);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(defaults);
    setError("");
    setCopied(false);
    setOpened(false);
  }, [open, defaults]);

  const mailtoUrl = buildQuoteMailtoUrl(form);
  const fileName = quotePdfFileName(quote);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(form.body);
      setCopied(true);
      setError("");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("No pudimos copiar el mensaje. Selecciónalo y cópialo manualmente.");
    }
  };

  const handleValidate = (): boolean => {
    if (!form.to.trim()) {
      setError("Escribe el correo del cliente.");
      return false;
    }
    if (!emailPattern.test(form.to.trim())) {
      setError("El correo del cliente no tiene un formato válido.");
      return false;
    }
    if (!form.subject.trim()) {
      setError("Escribe el asunto del correo.");
      return false;
    }
    setError("");
    return true;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Compartir por correo"
      subtitle={`Cotización ${quote.code} · ${quote.title}`}
      width="lg"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-md border border-secondary-200 bg-secondary-50 px-3 py-2 text-[11px] leading-relaxed text-secondary-900">
          <i className="ri-mail-send-line mt-0.5" aria-hidden="true" />
          <p>
            Se abrirá tu correo con el asunto y el mensaje ya escritos. Descarga el PDF y adjúntalo antes de
            enviar (<span className="font-medium">{fileName}</span>).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Para" htmlFor="share-to" required hint="Contacto principal del cliente">
            <TextInput
              id="share-to"
              name="share_to"
              type="email"
              value={form.to}
              placeholder="cliente@empresa.com"
              autoComplete="off"
              onChange={(event) => setForm((prev) => ({ ...prev, to: event.target.value }))}
            />
          </Field>
          <Field label="Cliente" htmlFor="share-customer">
            <TextInput
              id="share-customer"
              name="share_customer"
              value={customer?.company ?? "Cliente sin asignar"}
              readOnly
              className="bg-background-100 text-foreground-600"
            />
          </Field>
        </div>

        <Field label="Asunto" htmlFor="share-subject" required>
          <TextInput
            id="share-subject"
            name="share_subject"
            value={form.subject}
            onChange={(event) => setForm((prev) => ({ ...prev, subject: event.target.value }))}
          />
        </Field>

        <Field label="Mensaje" htmlFor="share-body" required hint={`${form.body.length} de 900 caracteres`}>
          <TextArea
            id="share-body"
            name="share_body"
            rows={9}
            maxLength={900}
            className="text-[13px] leading-relaxed"
            value={form.body}
            onChange={(event) => setForm((prev) => ({ ...prev, body: event.target.value }))}
          />
        </Field>

        {error && <FormError message={error} />}

        {copied && (
          <div className="flex items-center gap-2 rounded-md border border-primary-200 bg-primary-50 px-3 py-2 text-[11px] text-primary-900">
            <i className="ri-checkbox-circle-line" aria-hidden="true" />
            Mensaje copiado al portapapeles.
          </div>
        )}

        {opened && !error && (
          <div className="flex items-start gap-2 rounded-md border border-primary-200 bg-primary-50 px-3 py-2 text-[11px] leading-relaxed text-primary-900">
            <i className="ri-checkbox-circle-line mt-0.5" aria-hidden="true" />
            <span>
              Abrimos tu correo con el mensaje listo. No olvides adjuntar <span className="font-medium">{fileName}</span>.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-background-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" icon="ri-file-copy-line" onClick={() => void handleCopy()}>
              Copiar mensaje
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon="ri-download-2-line"
              onClick={() => downloadQuotePdf({ quote, customer, template })}
            >
              Descargar PDF
            </Button>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <a
              href={mailtoUrl}
              onClick={(event) => {
                if (!handleValidate()) {
                  event.preventDefault();
                  return;
                }
                setOpened(true);
              }}
              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-primary-600 px-3 text-[12px] font-medium text-background-50 transition-colors hover:bg-primary-700"
            >
              <span className="flex h-4 w-4 items-center justify-center">
                <i className="ri-send-plane-line text-[15px] leading-none" aria-hidden="true" />
              </span>
              Abrir en mi correo
            </a>
          </div>
        </div>
      </div>
    </Modal>
  );
}