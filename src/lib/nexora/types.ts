export type Currency = "USD" | "DOP";

export type CustomerStatus = "activo" | "prospecto" | "inactivo";

export interface Contact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  primary?: boolean;
}

export interface CustomerNote {
  id: string;
  date: string;
  author: string;
  body: string;
}

export interface Customer {
  id: string;
  company: string;
  industry: string;
  country: string;
  city: string;
  taxId: string;
  status: CustomerStatus;
  since: string;
  contacts: Contact[];
  services: string[];
  notes: CustomerNote[];
}

export type SubscriptionKind = "soporte" | "plataforma";
export type BillingCycle = "mensual" | "anual";
export type SubscriptionStatus = "activa" | "pendiente" | "vencida" | "pausada" | "cancelada";

export interface SubscriptionChange {
  id: string;
  date: string;
  description: string;
  author: string;
}

export interface Subscription {
  id: string;
  customerId: string;
  service: SubscriptionKind;
  planName: string;
  amount: number;
  currency: Currency;
  billingCycle: BillingCycle;
  startDate: string;
  nextRenewal: string;
  status: SubscriptionStatus;
  /** Usuarios (cuentas) contratados en el plan. */
  seats: number;
  /** Costo unitario por usuario. El monto total = seats × pricePerSeat. */
  pricePerSeat: number;
  includedUnits: number;
  unitLabel: string;
  changes: SubscriptionChange[];
  notes: string;
}

export type PaymentStatus = "pagado" | "pendiente" | "vencido";

export interface Payment {
  id: string;
  customerId: string;
  subscriptionId?: string;
  concept: string;
  amount: number;
  currency: Currency;
  date: string;
  periodStart: string;
  periodEnd: string;
  status: PaymentStatus;
  reference: string;
  processorUrl: string;
  /** Folio del comprobante. Se asigna automáticamente cuando el pago queda como pagado. */
  receiptCode?: string;
}

export type ProjectStatus = "planificado" | "en_curso" | "en_revision" | "completado" | "pausado";
export type ProjectModel = "jose_lisbeth" | "externo";

export interface ProjectTask {
  id: string;
  title: string;
  done: boolean;
  dueDate: string;
}

export interface ProjectExpense {
  id: string;
  concept: string;
  amount: number;
  date: string;
}

export interface ProjectDocument {
  id: string;
  name: string;
  type: string;
  addedAt: string;
  /** Archivo descargable (data URI o URL). Vacío cuando solo está registrado el nombre. */
  fileUrl?: string;
}

export type FixedExpenseCategory =
  | "diseno"
  | "desarrollo"
  | "hosting"
  | "dominio"
  | "productividad"
  | "marketing"
  | "otro";

export type FixedExpenseStatus = "activa" | "pausada" | "cancelada";

/** Gasto fijo de Nexora: herramientas y servicios que se pagan cada ciclo para operar los proyectos. */
export interface FixedExpense {
  id: string;
  name: string;
  category: FixedExpenseCategory;
  amount: number;
  currency: Currency;
  billingCycle: BillingCycle;
  /** Próxima fecha de cobro de la herramienta. */
  renewalDate: string;
  /** Fecha en la que se cubrió el último ciclo. */
  lastPaidDate?: string;
  status: FixedExpenseStatus;
  paymentMethod: string;
  /** Proyecto al que se imputa la herramienta, si aplica. */
  projectId?: string;
  notes: string;
}

export interface Project {
  id: string;
  name: string;
  customerId: string;
  model: ProjectModel;
  status: ProjectStatus;
  contractAmount: number;
  currency: Currency;
  startDate: string;
  dueDate: string;
  deliveredAt?: string;
  externalDeveloper?: string;
  expenses: ProjectExpense[];
  tasks: ProjectTask[];
  documents: ProjectDocument[];
  notes: string;
}

export type SupportStatus = "abierto" | "en_progreso" | "esperando_cliente" | "resuelto" | "cerrado";
/** Cómo se cobra el soporte del cliente. */
export type SupportCoverage = "incluido" | "puntual";
export type SupportPriority = "baja" | "media" | "alta" | "urgente";
export type SupportChannel = "correo" | "whatsapp" | "telefono" | "portal";

export interface SupportTicket {
  id: string;
  /** Folio visible del ticket. Ej. SP-1042. */
  code: string;
  subject: string;
  customerId?: string;
  status: SupportStatus;
  priority: SupportPriority;
  channel: SupportChannel;
  assignee: string;
  openedAt: string;
  dueDate: string;
  description: string;
  resolution: string;
  updatedAt: string;
  /** Indica si el soporte está cubierto por la suscripción o es un cobro único. */
  coverage: SupportCoverage;
  /** Monto a cobrar cuando el soporte es puntual. */
  coverageAmount: number;
  /** Pago generado automáticamente para el soporte puntual. */
  paymentId?: string;
}

export type Role = "control" | "admin" | "finanzas" | "soporte";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  roleLabel: string;
  /** Secciones otorgadas manualmente por Control total. Vacío = permisos del rol. */
  permissions: string[];
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  /** Los accesos nuevos quedan como "pendiente" hasta que control les asigna un rol. */
  role: Role | "pendiente";
  roleLabel: string;
  /** Si está inactivo no puede iniciar sesión. */
  active: boolean;
  /** Secciones habilitadas individualmente (vacío = permisos del rol). */
  permissions: string[];
  createdAt: string;
}

export type QuoteStatus = "borrador" | "enviada" | "negociacion" | "aprobada" | "rechazada" | "vencida";

export interface QuoteItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

/** Propuesta comercial enviada a un cliente. */
export interface Quote {
  id: string;
  /** Folio visible. Ej. COT-2026-041 */
  code: string;
  customerId: string;
  title: string;
  quoteDate: string;
  validUntil: string;
  currency: Currency;
  status: QuoteStatus;
  /** Porcentaje de impuesto aplicado sobre el subtotal menos el descuento. */
  taxRate: number;
  discount: number;
  items: QuoteItem[];
  notes: string;
  terms: string;
  templateId?: string;
  /** Pago generado automáticamente al aprobar la cotización. */
  paymentId?: string;
}

/** Plantilla del documento de cotización (datos de la empresa, condiciones y pie). */
export interface QuoteTemplate {
  id: string;
  name: string;
  isDefault: boolean;
  companyName: string;
  companyTagline: string;
  /** NIT o identificación fiscal de la empresa. */
  companyTaxId: string;
  companyEmail: string;
  companyPhone: string;
  companyWebsite: string;
  companyAddress: string;
  /** Impuesto por defecto al crear una cotización. */
  taxRate: number;
  /** Días de vigencia que se proponen al crear una cotización. */
  validityDays: number;
  terms: string;
  footerNote: string;
}

export interface NexoraData {
  customers: Customer[];
  subscriptions: Subscription[];
  payments: Payment[];
  projects: Project[];
  fixedExpenses: FixedExpense[];
  tickets: SupportTicket[];
  quotes: Quote[];
  quoteTemplates: QuoteTemplate[];
}