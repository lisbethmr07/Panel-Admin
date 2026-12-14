import { formatDate, money, relativeDay } from "@/lib/nexora/format";
import type { Contact, Customer, Payment } from "@/lib/nexora/types";

/** Deja solo dígitos: wa.me exige el número internacional sin signos ni espacios. */
export function whatsappNumber(phone: string | null | undefined): string {
  if (!phone) return "";
  return phone.replace(/\D/g, "");
}

export function isValidWhatsappNumber(phone: string | null | undefined): boolean {
  const digits = whatsappNumber(phone);
  return digits.length >= 8 && digits.length <= 15;
}

function firstName(fullName: string): string {
  const clean = fullName.trim();
  if (!clean || clean === "—") return "";
  const withoutTitle = clean.replace(/^(dra?\.|lic\.|ing\.|prof\.|sr\.|sra\.)\s+/i, "");
  return withoutTitle.split(" ")[0] ?? "";
}

/** Contacto principal con teléfono utilizable, o el primero que lo tenga. */
export function reminderContact(customer?: Customer | null): Contact | null {
  if (!customer) return null;
  const withPhone = customer.contacts.filter((contact) => isValidWhatsappNumber(contact.phone));
  if (withPhone.length === 0) return null;
  return withPhone.find((contact) => contact.primary) ?? withPhone[0];
}

export interface ReminderDraft {
  greeting: string;
  intro: string;
  lines: string[];
  closing: string;
  body: string;
}

interface ReminderInput {
  payment: Payment;
  customer?: Customer | null;
  contact?: Contact | null;
  /** Nombre de la empresa configurado en Mi empresa. */
  companyName?: string;
}

export function buildReminderDraft({ payment, customer, contact, companyName }: ReminderInput): ReminderDraft {
  const name = contact ? firstName(contact.name) : "";
  const greeting = name ? `Hola ${name},` : "Hola,";
  const company = customer?.company ?? "su empresa";
  const sender = companyName?.trim() || "Nexora Digital";
  const overdue = payment.status === "vencido";

  const intro = overdue
    ? `Le escribimos de ${sender} para recordarle que el pago de ${company} está vencido.`
    : `Le escribimos de ${sender} para recordarle el próximo pago de ${company}.`;

  const lines = [
    `Concepto: ${payment.concept}`,
    `Monto: ${money(payment.amount)} ${payment.currency}`,
    `Fecha: ${formatDate(payment.date)} (${relativeDay(payment.date)})`,
    `Período cubierto: ${formatDate(payment.periodStart)} — ${formatDate(payment.periodEnd)}`,
    `Referencia: ${payment.reference}`,
  ];

  const closing = overdue
    ? "Si ya lo realizó, puede responder este mensaje con el comprobante y lo registramos de inmediato. ¡Gracias!"
    : "Puede responder este mensaje con cualquier duda o con el comprobante cuando lo realice. ¡Gracias!";

  const body = [greeting, "", intro, "", ...lines.map((line) => `• ${line}`), "", closing].join("\n");

  return { greeting, intro, lines, closing, body };
}

export function whatsappLink(phone: string, message: string): string {
  return `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(message)}`;
}