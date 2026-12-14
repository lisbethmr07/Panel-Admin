import { computeQuoteTotals } from "@/lib/nexora/calc";
import { formatDate, money } from "@/lib/nexora/format";
import type { Customer, Quote, QuoteTemplate } from "@/lib/nexora/types";

export interface QuoteShareMail {
  /** Correo del contacto principal del cliente, si existe. */
  to: string;
  subject: string;
  body: string;
}

interface QuoteShareInput {
  quote: Quote;
  customer?: Customer;
  template?: QuoteTemplate;
}

/**
 * Construye el asunto y el mensaje predefinidos para enviar la cotización
 * en PDF al cliente. El asunto y el cuerpo se pueden editar antes de enviar.
 */
export function buildQuoteShareMail({ quote, customer, template }: QuoteShareInput): QuoteShareMail {
  const totals = computeQuoteTotals(quote);
  const companyName = template?.companyName || "Nexora Digital";
  const contact =
    customer?.contacts.find((item) => item.primary) ?? customer?.contacts[0] ?? undefined;
  const greetingName = contact?.name?.trim() || customer?.company?.trim() || "equipo";

  const subject = `Cotización ${quote.code} · ${quote.title}`.trim();

  const lines = [
    `Hola ${greetingName},`,
    "",
    `Te comparto la cotización ${quote.code} correspondiente a “${quote.title}”, por un total de ${money(
      totals.total,
      true,
    )} ${quote.currency}.`,
    "",
    `La propuesta tiene vigencia hasta el ${formatDate(quote.validUntil)}. Adjunto encontrarás el documento en PDF con el detalle de los conceptos y las condiciones.`,
    "",
    "Quedo atento a tus comentarios para ajustar el alcance o avanzar con la aprobación.",
    "",
    "Saludos cordiales,",
    companyName,
    template?.companyEmail ?? "",
    template?.companyPhone ?? "",
  ].filter((line, index, all) => !(line === "" && all[index - 1] === ""));

  return {
    to: contact?.email ?? "",
    subject,
    body: lines.join("\n"),
  };
}

/** Enlace mailto con el asunto y el mensaje ya codificados. */
export function buildQuoteMailtoUrl({ to, subject, body }: QuoteShareMail): string {
  const params = new URLSearchParams();
  params.set("subject", subject);
  params.set("body", body);
  return `mailto:${encodeURIComponent(to)}?${params.toString()}`;
}