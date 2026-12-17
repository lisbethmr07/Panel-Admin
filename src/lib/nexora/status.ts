import type { BadgeTone } from "@/components/base/Badge";
import type {
  BillingCycle,
  CustomerStatus,
  FixedExpenseCategory,
  FixedExpenseStatus,
  PaymentStatus,
  ProjectModel,
  ProjectStatus,
  QuoteStatus,
  SubscriptionKind,
  SubscriptionStatus,
  SupportChannel,
  SupportCoverage,
  SupportPriority,
  SupportStatus,
} from "@/lib/nexora/types";

interface Meta {
  label: string;
  tone: BadgeTone;
}

export const subscriptionStatusMeta: Record<SubscriptionStatus, Meta> = {
  activa: { label: "Activa", tone: "positive" },
  pendiente: { label: "Pendiente", tone: "warning" },
  vencida: { label: "Vencida", tone: "danger" },
  pausada: { label: "Pausada", tone: "neutral" },
  cancelada: { label: "Cancelada", tone: "neutral" },
};

export const paymentStatusMeta: Record<PaymentStatus, Meta> = {
  pagado: { label: "Pagado", tone: "positive" },
  pendiente: { label: "Pendiente", tone: "warning" },
  vencido: { label: "Vencido", tone: "danger" },
};

export const quoteStatusMeta: Record<QuoteStatus, Meta> = {
  borrador: { label: "Borrador", tone: "neutral" },
  enviada: { label: "Enviada", tone: "warning" },
  negociacion: { label: "En negociación", tone: "info" },
  aprobada: { label: "Aprobada", tone: "positive" },
  rechazada: { label: "Rechazada", tone: "danger" },
  vencida: { label: "Vencida", tone: "info" },
};

export const projectStatusMeta: Record<ProjectStatus, Meta> = {
  planificado: { label: "Planificado", tone: "info" },
  en_curso: { label: "En curso", tone: "positive" },
  en_revision: { label: "En revisión", tone: "warning" },
  completado: { label: "Completado", tone: "info" },
  pausado: { label: "Pausado", tone: "neutral" },
};

export const ticketStatusMeta: Record<SupportStatus, Meta> = {
  abierto: { label: "Abierto", tone: "warning" },
  en_progreso: { label: "En progreso", tone: "info" },
  esperando_cliente: { label: "Esperando cliente", tone: "neutral" },
  resuelto: { label: "Resuelto", tone: "positive" },
  cerrado: { label: "Cerrado", tone: "neutral" },
};

export const ticketPriorityMeta: Record<SupportPriority, Meta> = {
  baja: { label: "Baja", tone: "neutral" },
  media: { label: "Media", tone: "info" },
  alta: { label: "Alta", tone: "warning" },
  urgente: { label: "Urgente", tone: "danger" },
};

export const ticketCoverageMeta: Record<SupportCoverage, Meta> = {
  incluido: { label: "Incluido en suscripción", tone: "info" },
  puntual: { label: "Soporte puntual", tone: "warning" },
};

export const ticketChannelLabel: Record<SupportChannel, string> = {
  correo: "Correo",
  whatsapp: "WhatsApp",
  telefono: "Teléfono",
  portal: "Portal",
};

export const customerStatusMeta: Record<CustomerStatus, Meta> = {
  activo: { label: "Activo", tone: "positive" },
  prospecto: { label: "Prospecto", tone: "warning" },
  inactivo: { label: "Inactivo", tone: "neutral" },
};

export const subscriptionKindLabel: Record<SubscriptionKind, string> = {
  soporte: "Soporte recurrente",
  plataforma: "Acceso a plataforma",
};

export const billingCycleLabel: Record<BillingCycle, string> = {
  mensual: "Mensual",
  anual: "Anual",
};

export const projectModelLabel: Record<ProjectModel, string> = {
  jose_lisbeth: "Reparto Jose Omar / Lisbeth / Nexora",
  externo: "Desarrollador externo (25%)",
};

export const fixedExpenseCategoryLabel: Record<FixedExpenseCategory, string> = {
  diseno: "Diseño",
  desarrollo: "Desarrollo",
  hosting: "Hosting y despliegue",
  dominio: "Dominios y seguridad",
  productividad: "Productividad",
  marketing: "Marketing",
  otro: "Otra herramienta",
};

export const fixedExpenseStatusMeta: Record<FixedExpenseStatus, Meta> = {
  activa: { label: "Activa", tone: "positive" },
  pausada: { label: "Pausada", tone: "warning" },
  cancelada: { label: "Cancelada", tone: "neutral" },
};

export const FIXED_EXPENSE_CATEGORIES: FixedExpenseCategory[] = [
  "diseno",
  "desarrollo",
  "hosting",
  "dominio",
  "productividad",
  "marketing",
  "otro",
];

export const FIXED_EXPENSE_STATUSES: FixedExpenseStatus[] = ["activa", "pausada", "cancelada"];

export const fixedExpenseCategoryIcon: Record<FixedExpenseCategory, string> = {
  diseno: "ri-palette-line",
  desarrollo: "ri-code-s-slash-line",
  hosting: "ri-cloud-line",
  dominio: "ri-global-line",
  productividad: "ri-file-list-3-line",
  marketing: "ri-megaphone-line",
  otro: "ri-tools-line",
};

export const SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
  "activa",
  "pendiente",
  "vencida",
  "pausada",
  "cancelada",
];

export const PAYMENT_STATUSES: PaymentStatus[] = ["pagado", "pendiente", "vencido"];

export const PROJECT_STATUSES: ProjectStatus[] = [
  "planificado",
  "en_curso",
  "en_revision",
  "completado",
  "pausado",
];

export const TICKET_STATUSES: SupportStatus[] = [
  "abierto",
  "en_progreso",
  "esperando_cliente",
  "resuelto",
  "cerrado",
];

export const TICKET_PRIORITIES: SupportPriority[] = ["baja", "media", "alta", "urgente"];

export const TICKET_CHANNELS: SupportChannel[] = ["correo", "whatsapp", "telefono", "portal"];

export const SUPPORT_COVERAGES: SupportCoverage[] = ["incluido", "puntual"];

export const QUOTE_STATUSES: QuoteStatus[] = [
  "borrador",
  "enviada",
  "negociacion",
  "aprobada",
  "rechazada",
  "vencida",
];