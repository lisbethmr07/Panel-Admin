import { supabase } from "@/lib/supabase/client";
import type {
  Contact,
  Currency,
  Customer,
  CustomerNote,
  CustomerStatus,
  FixedExpense,
  NexoraData,
  Payment,
  PaymentStatus,
  Project,
  ProjectDocument,
  ProjectExpense,
  ProjectModel,
  ProjectStatus,
  ProjectTask,
  Quote,
  QuoteItem,
  QuoteTemplate,
  Subscription,
  SubscriptionChange,
  SupportChannel,
  SupportPriority,
  SupportStatus,
  SupportTicket,
} from "@/lib/nexora/types";

/* ============================================================
   Utilidades de conversión entre la base (snake_case) y la app.
   ============================================================ */

const text = (value: string | null | undefined): string => value ?? "";
const day = (value: string | null | undefined): string => (value ? String(value).slice(0, 10) : "");
const amount = (value: number | string | null | undefined): number => Number(value ?? 0);

interface CustomerRow {
  id: string;
  company: string;
  industry: string | null;
  country: string | null;
  city: string | null;
  tax_id: string | null;
  status: string | null;
  since: string | null;
  services: string[] | null;
}

interface ContactRow {
  id: string;
  customer_id: string;
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  is_primary: boolean | null;
}

interface NoteRow {
  id: string;
  customer_id: string;
  note_date: string | null;
  author: string | null;
  body: string;
}

interface SubscriptionRow {
  id: string;
  customer_id: string;
  service: string | null;
  plan_name: string | null;
  amount: number | string | null;
  currency: string | null;
  billing_cycle: string | null;
  start_date: string | null;
  next_renewal: string | null;
  status: string | null;
  seats: number | null;
  price_per_seat: number | string | null;
  included_units: number | null;
  unit_label: string | null;
  notes: string | null;
}

interface ChangeRow {
  id: string;
  subscription_id: string;
  change_date: string | null;
  description: string | null;
  author: string | null;
}

interface PaymentRow {
  id: string;
  customer_id: string;
  subscription_id: string | null;
  concept: string | null;
  amount: number | string | null;
  currency: string | null;
  payment_date: string | null;
  period_start: string | null;
  period_end: string | null;
  status: string | null;
  reference: string | null;
  processor_url: string | null;
  receipt_code: string | null;
}

interface ProjectRow {
  id: string;
  customer_id: string;
  name: string;
  model: string | null;
  status: string | null;
  contract_amount: number | string | null;
  currency: string | null;
  start_date: string | null;
  due_date: string | null;
  delivered_at: string | null;
  external_developer: string | null;
  notes: string | null;
}

interface TaskRow {
  id: string;
  project_id: string;
  title: string;
  is_done: boolean | null;
  due_date: string | null;
  sort_order: number | null;
}

interface ExpenseRow {
  id: string;
  project_id: string;
  concept: string;
  amount: number | string | null;
  expense_date: string | null;
}

interface DocumentRow {
  id: string;
  project_id: string;
  name: string;
  doc_type: string | null;
  added_at: string | null;
  file_url: string | null;
}

interface FixedExpenseRow {
  id: string;
  name: string;
  category: string | null;
  amount: number | string | null;
  currency: string | null;
  billing_cycle: string | null;
  renewal_date: string | null;
  last_paid_date: string | null;
  status: string | null;
  payment_method: string | null;
  project_id: string | null;
  notes: string | null;
}

interface TicketRow {
  id: string;
  code: string | null;
  subject: string;
  customer_id: string | null;
  status: string | null;
  priority: string | null;
  channel: string | null;
  assignee: string | null;
  opened_at: string | null;
  due_date: string | null;
  description: string | null;
  resolution: string | null;
  updated_at: string | null;
  coverage: string | null;
  coverage_amount: number | string | null;
  payment_id: string | null;
}

interface QuoteRow {
  id: string;
  code: string;
  customer_id: string;
  title: string;
  quote_date: string | null;
  valid_until: string | null;
  currency: string | null;
  status: string | null;
  tax_rate: number | string | null;
  discount: number | string | null;
  items: unknown;
  notes: string | null;
  terms: string | null;
  template_id: string | null;
  payment_id: string | null;
}

interface QuoteTemplateRow {
  id: string;
  name: string;
  is_default: boolean | null;
  company_name: string | null;
  company_tagline: string | null;
  company_tax_id: string | null;
  company_email: string | null;
  company_phone: string | null;
  company_website: string | null;
  company_address: string | null;
  tax_rate: number | string | null;
  validity_days: number | null;
  terms: string | null;
  footer_note: string | null;
}

function quoteItems(value: unknown): QuoteItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const row = item as Partial<QuoteItem>;
    return {
      id: String(row.id ?? `item-${index + 1}`),
      description: String(row.description ?? ""),
      quantity: Number(row.quantity ?? 1),
      unitPrice: Number(row.unitPrice ?? 0),
    };
  });
}

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  active: boolean;
  permissions: string[] | null;
  created_at: string;
}

function groupBy<T>(rows: T[], key: (row: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  rows.forEach((row) => {
    const id = key(row);
    const list = map.get(id);
    if (list) list.push(row);
    else map.set(id, [row]);
  });
  return map;
}

function fail(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

/* ============================================================
   Lectura completa del panel
   ============================================================ */

export async function loadNexoraData(): Promise<NexoraData> {
  const [customers, contacts, notes, subscriptions, changes, payments, projects, tasks, expenses, documents, fixedExpenses, tickets, quotes, quoteTemplates] =
    await Promise.all([
      supabase.from("customers").select("*").order("created_at", { ascending: true }),
      supabase.from("contacts").select("*").order("created_at", { ascending: true }),
      supabase.from("customer_notes").select("*").order("note_date", { ascending: false }),
      supabase.from("subscriptions").select("*").order("created_at", { ascending: true }),
      supabase.from("subscription_changes").select("*").order("change_date", { ascending: false }),
      supabase.from("payments").select("*").order("payment_date", { ascending: false }),
      supabase.from("projects").select("*").order("created_at", { ascending: true }),
      supabase.from("project_tasks").select("*").order("sort_order", { ascending: true }),
      supabase.from("project_expenses").select("*").order("expense_date", { ascending: true }),
      supabase.from("project_documents").select("*").order("added_at", { ascending: true }),
      supabase.from("fixed_expenses").select("*").order("renewal_date", { ascending: true }),
      supabase.from("support_tickets").select("*").order("opened_at", { ascending: false }),
      supabase.from("quotes").select("*").order("quote_date", { ascending: false }),
      supabase.from("quote_templates").select("*").order("created_at", { ascending: true }),
    ]);

  [
    customers,
    contacts,
    notes,
    subscriptions,
    changes,
    payments,
    projects,
    tasks,
    expenses,
    documents,
    fixedExpenses,
    tickets,
    quotes,
    quoteTemplates,
  ].forEach((result) => fail(result.error));

  const contactMap = groupBy((contacts.data ?? []) as ContactRow[], (row) => row.customer_id);
  const noteMap = groupBy((notes.data ?? []) as NoteRow[], (row) => row.customer_id);
  const changeMap = groupBy((changes.data ?? []) as ChangeRow[], (row) => row.subscription_id);
  const taskMap = groupBy((tasks.data ?? []) as TaskRow[], (row) => row.project_id);
  const expenseMap = groupBy((expenses.data ?? []) as ExpenseRow[], (row) => row.project_id);
  const documentMap = groupBy((documents.data ?? []) as DocumentRow[], (row) => row.project_id);

  const customerList: Customer[] = ((customers.data ?? []) as CustomerRow[]).map((row) => ({
    id: row.id,
    company: row.company,
    industry: text(row.industry),
    country: text(row.country),
    city: text(row.city),
    taxId: text(row.tax_id),
    status: (row.status ?? "activo") as CustomerStatus,
    since: day(row.since),
    services: row.services ?? [],
    contacts: (contactMap.get(row.id) ?? []).map<Contact>((contact) => ({
      id: contact.id,
      name: contact.name,
      role: text(contact.role),
      email: text(contact.email),
      phone: text(contact.phone),
      primary: Boolean(contact.is_primary),
    })),
    notes: (noteMap.get(row.id) ?? []).map<CustomerNote>((note) => ({
      id: note.id,
      date: day(note.note_date),
      author: text(note.author),
      body: note.body,
    })),
  }));

  const subscriptionList: Subscription[] = ((subscriptions.data ?? []) as SubscriptionRow[]).map((row) => ({
    id: row.id,
    customerId: row.customer_id,
    service: (row.service ?? "plataforma") as Subscription["service"],
    planName: text(row.plan_name),
    amount: amount(row.amount),
    currency: (row.currency ?? "USD") as Currency,
    billingCycle: (row.billing_cycle ?? "mensual") as Subscription["billingCycle"],
    startDate: day(row.start_date),
    nextRenewal: day(row.next_renewal),
    status: (row.status ?? "activa") as Subscription["status"],
    seats: Number(row.seats ?? 1),
    pricePerSeat: amount(row.price_per_seat),
    includedUnits: Number(row.included_units ?? 1),
    unitLabel: text(row.unit_label) || "usuarios",
    notes: text(row.notes),
    changes: (changeMap.get(row.id) ?? []).map<SubscriptionChange>((change) => ({
      id: change.id,
      date: day(change.change_date),
      description: text(change.description),
      author: text(change.author),
    })),
  }));

  const paymentList: Payment[] = ((payments.data ?? []) as PaymentRow[]).map((row) => ({
    id: row.id,
    customerId: row.customer_id,
    subscriptionId: row.subscription_id ?? undefined,
    concept: text(row.concept),
    amount: amount(row.amount),
    currency: (row.currency ?? "USD") as Currency,
    date: day(row.payment_date),
    periodStart: day(row.period_start),
    periodEnd: day(row.period_end),
    status: (row.status ?? "pendiente") as PaymentStatus,
    reference: text(row.reference),
    processorUrl: text(row.processor_url),
    receiptCode: row.receipt_code ?? undefined,
  }));

  const projectList: Project[] = ((projects.data ?? []) as ProjectRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    customerId: row.customer_id,
    model: (row.model ?? "jose_lisbeth") as ProjectModel,
    status: (row.status ?? "planificado") as ProjectStatus,
    contractAmount: amount(row.contract_amount),
    currency: (row.currency ?? "USD") as Currency,
    startDate: day(row.start_date),
    dueDate: day(row.due_date),
    deliveredAt: row.delivered_at ? day(row.delivered_at) : undefined,
    externalDeveloper: text(row.external_developer),
    notes: text(row.notes),
    tasks: (taskMap.get(row.id) ?? []).map<ProjectTask>((task) => ({
      id: task.id,
      title: task.title,
      done: Boolean(task.is_done),
      dueDate: day(task.due_date),
    })),
    expenses: (expenseMap.get(row.id) ?? []).map<ProjectExpense>((expense) => ({
      id: expense.id,
      concept: expense.concept,
      amount: amount(expense.amount),
      date: day(expense.expense_date),
    })),
    documents: (documentMap.get(row.id) ?? []).map<ProjectDocument>((document) => ({
      id: document.id,
      name: document.name,
      type: text(document.doc_type) || "Otro",
      addedAt: day(document.added_at),
      fileUrl: document.file_url ?? undefined,
    })),
  }));

  const ticketList: SupportTicket[] = ((tickets.data ?? []) as TicketRow[]).map((row) => ({
    id: row.id,
    code: text(row.code),
    subject: row.subject,
    customerId: row.customer_id ?? undefined,
    status: (row.status ?? "abierto") as SupportStatus,
    priority: (row.priority ?? "media") as SupportPriority,
    channel: (row.channel ?? "correo") as SupportChannel,
    assignee: text(row.assignee),
    openedAt: day(row.opened_at),
    dueDate: day(row.due_date),
    description: text(row.description),
    resolution: text(row.resolution),
    updatedAt: day(row.updated_at),
    coverage: (row.coverage ?? "incluido") as SupportTicket["coverage"],
    coverageAmount: amount(row.coverage_amount),
    paymentId: row.payment_id ?? undefined,
  }));

  const fixedExpenseList: FixedExpense[] = ((fixedExpenses.data ?? []) as FixedExpenseRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    category: (row.category ?? "otro") as FixedExpense["category"],
    amount: amount(row.amount),
    currency: (row.currency ?? "USD") as Currency,
    billingCycle: (row.billing_cycle ?? "mensual") as FixedExpense["billingCycle"],
    renewalDate: day(row.renewal_date),
    lastPaidDate: row.last_paid_date ? day(row.last_paid_date) : undefined,
    status: (row.status ?? "activa") as FixedExpense["status"],
    paymentMethod: text(row.payment_method),
    projectId: row.project_id ?? undefined,
    notes: text(row.notes),
  }));

  const quoteList: Quote[] = ((quotes.data ?? []) as QuoteRow[]).map((row) => ({
    id: row.id,
    code: text(row.code),
    customerId: row.customer_id,
    title: row.title,
    quoteDate: day(row.quote_date),
    validUntil: day(row.valid_until),
    currency: (row.currency ?? "USD") as Currency,
    status: (row.status ?? "borrador") as Quote["status"],
    taxRate: Number(row.tax_rate ?? 0),
    discount: amount(row.discount),
    items: quoteItems(row.items),
    notes: text(row.notes),
    terms: text(row.terms),
    templateId: row.template_id ?? undefined,
    paymentId: row.payment_id ?? undefined,
  }));

  const quoteTemplateList: QuoteTemplate[] = ((quoteTemplates.data ?? []) as QuoteTemplateRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    isDefault: Boolean(row.is_default),
    companyName: text(row.company_name),
    companyTagline: text(row.company_tagline),
    companyTaxId: text(row.company_tax_id),
    companyEmail: text(row.company_email),
    companyPhone: text(row.company_phone),
    companyWebsite: text(row.company_website),
    companyAddress: text(row.company_address),
    taxRate: Number(row.tax_rate ?? 0),
    validityDays: Number(row.validity_days ?? 15),
    terms: text(row.terms),
    footerNote: text(row.footer_note),
  }));

  return {
    customers: customerList,
    subscriptions: subscriptionList,
    payments: paymentList,
    projects: projectList,
    fixedExpenses: fixedExpenseList,
    tickets: ticketList,
    quotes: quoteList,
    quoteTemplates: quoteTemplateList,
  };
}

/* ============================================================
   Operaciones genéricas
   ============================================================ */

async function insertRows(table: string, rows: Record<string, unknown>[]): Promise<void> {
  if (rows.length === 0) return;
  const { error } = await supabase.from(table).upsert(rows);
  fail(error);
}

async function removeRow(table: string, id: string): Promise<void> {
  const { error } = await supabase.from(table).delete().eq("id", id);
  fail(error);
}

async function syncChildren(
  table: string,
  parentColumn: string,
  parentId: string,
  rows: Record<string, unknown>[],
): Promise<void> {
  const { data, error } = await supabase.from(table).select("id").eq(parentColumn, parentId);
  fail(error);
  const keep = new Set(rows.map((row) => String(row.id)));
  const stale = ((data ?? []) as { id: string }[]).map((row) => row.id).filter((id) => !keep.has(id));
  if (stale.length > 0) {
    const { error: deleteError } = await supabase.from(table).delete().in("id", stale);
    fail(deleteError);
  }
  await insertRows(table, rows);
}

/* ============================================================
   Clientes
   ============================================================ */

function customerRow(customer: Customer) {
  return {
    id: customer.id,
    company: customer.company,
    industry: customer.industry,
    country: customer.country,
    city: customer.city,
    tax_id: customer.taxId,
    status: customer.status,
    since: customer.since || new Date().toISOString().slice(0, 10),
    services: customer.services,
  };
}

function contactRow(customerId: string, contact: Contact) {
  return {
    id: contact.id,
    customer_id: customerId,
    name: contact.name,
    role: contact.role,
    email: contact.email,
    phone: contact.phone,
    is_primary: Boolean(contact.primary),
  };
}

function noteRow(customerId: string, note: CustomerNote) {
  return {
    id: note.id,
    customer_id: customerId,
    note_date: note.date,
    author: note.author,
    body: note.body,
  };
}

export async function saveCustomer(customer: Customer): Promise<void> {
  await insertRows("customers", [customerRow(customer)]);
  await syncChildren("contacts", "customer_id", customer.id, customer.contacts.map((item) => contactRow(customer.id, item)));
  await syncChildren("customer_notes", "customer_id", customer.id, customer.notes.map((item) => noteRow(customer.id, item)));
}

export async function deleteCustomer(id: string): Promise<void> {
  await removeRow("customers", id);
}

export async function saveContact(customerId: string, contact: Contact): Promise<void> {
  await insertRows("contacts", [contactRow(customerId, contact)]);
}

export async function deleteContact(contactId: string): Promise<void> {
  await removeRow("contacts", contactId);
}

export async function saveCustomerNote(customerId: string, note: CustomerNote): Promise<void> {
  await insertRows("customer_notes", [noteRow(customerId, note)]);
}

export async function deleteCustomerNote(noteId: string): Promise<void> {
  await removeRow("customer_notes", noteId);
}

/* ============================================================
   Suscripciones
   ============================================================ */

function subscriptionRow(subscription: Subscription) {
  return {
    id: subscription.id,
    customer_id: subscription.customerId,
    service: subscription.service,
    plan_name: subscription.planName,
    amount: subscription.amount,
    currency: subscription.currency,
    billing_cycle: subscription.billingCycle,
    start_date: subscription.startDate,
    next_renewal: subscription.nextRenewal,
    status: subscription.status,
    seats: subscription.seats,
    price_per_seat: subscription.pricePerSeat,
    included_units: subscription.includedUnits,
    unit_label: subscription.unitLabel,
    notes: subscription.notes,
  };
}

export async function saveSubscription(subscription: Subscription): Promise<void> {
  await insertRows("subscriptions", [subscriptionRow(subscription)]);
  await syncChildren(
    "subscription_changes",
    "subscription_id",
    subscription.id,
    subscription.changes.map((change) => ({
      id: change.id,
      subscription_id: subscription.id,
      change_date: change.date,
      description: change.description,
      author: change.author,
    })),
  );
}

export async function deleteSubscription(id: string): Promise<void> {
  await removeRow("subscriptions", id);
}

/* ============================================================
   Pagos
   ============================================================ */

function paymentRow(payment: Payment) {
  return {
    id: payment.id,
    customer_id: payment.customerId,
    subscription_id: payment.subscriptionId ?? null,
    concept: payment.concept,
    amount: payment.amount,
    currency: payment.currency,
    payment_date: payment.date,
    period_start: payment.periodStart || null,
    period_end: payment.periodEnd || null,
    status: payment.status,
    reference: payment.reference,
    processor_url: payment.processorUrl,
    receipt_code: payment.receiptCode ?? null,
  };
}

/**
 * Siguiente folio de comprobante del año. Formato REC-2026-0001.
 * Se calcula sobre los comprobantes ya emitidos, por lo que nunca se repite.
 */
async function nextReceiptCode(paymentDate: string): Promise<string> {
  const year = (paymentDate || new Date().toISOString().slice(0, 10)).slice(0, 4);
  const prefix = `REC-${year}-`;
  const { data, error } = await supabase
    .from("payments")
    .select("receipt_code")
    .like("receipt_code", `${prefix}%`);
  fail(error);
  const highest = ((data ?? []) as { receipt_code: string | null }[]).reduce((max, row) => {
    const sequence = Number(String(row.receipt_code ?? "").slice(prefix.length));
    return Number.isFinite(sequence) && sequence > max ? sequence : max;
  }, 0);
  return `${prefix}${String(highest + 1).padStart(4, "0")}`;
}

/**
 * Guarda el pago y, si queda como pagado, emite el comprobante automáticamente.
 */
export async function savePayment(payment: Payment): Promise<void> {
  const row = paymentRow(payment);
  if (!payment.receiptCode && payment.status === "pagado") {
    row.receipt_code = await nextReceiptCode(payment.date);
  }
  await insertRows("payments", [row]);
}

export async function updatePaymentStatus(id: string, status: PaymentStatus): Promise<void> {
  const patch: Record<string, unknown> = { status };
  if (status === "pagado") {
    const { data, error } = await supabase
      .from("payments")
      .select("id, receipt_code, payment_date")
      .eq("id", id)
      .maybeSingle();
    fail(error);
    const current = data as { receipt_code: string | null; payment_date: string | null } | null;
    if (current && !current.receipt_code) {
      patch.receipt_code = await nextReceiptCode(current.payment_date ?? "");
    }
  }
  const { error } = await supabase.from("payments").update(patch).eq("id", id);
  fail(error);
}

export async function deletePayment(id: string): Promise<void> {
  await removeRow("payments", id);
}

/* ============================================================
   Proyectos
   ============================================================ */

function projectRow(project: Project) {
  return {
    id: project.id,
    customer_id: project.customerId,
    name: project.name,
    model: project.model,
    status: project.status,
    contract_amount: project.contractAmount,
    currency: project.currency,
    start_date: project.startDate,
    due_date: project.dueDate,
    delivered_at: project.deliveredAt || null,
    external_developer: project.externalDeveloper ?? "",
    notes: project.notes,
  };
}

export async function saveProject(project: Project): Promise<void> {
  await insertRows("projects", [projectRow(project)]);
  await syncChildren(
    "project_tasks",
    "project_id",
    project.id,
    project.tasks.map((task, index) => ({
      id: task.id,
      project_id: project.id,
      title: task.title,
      is_done: task.done,
      due_date: task.dueDate,
      sort_order: index + 1,
    })),
  );
  await syncChildren(
    "project_expenses",
    "project_id",
    project.id,
    project.expenses.map((expense) => ({
      id: expense.id,
      project_id: project.id,
      concept: expense.concept,
      amount: expense.amount,
      expense_date: expense.date,
    })),
  );
  await syncChildren(
    "project_documents",
    "project_id",
    project.id,
    project.documents.map((document) => ({
      id: document.id,
      project_id: project.id,
      name: document.name,
      doc_type: document.type,
      added_at: document.addedAt,
      file_url: document.fileUrl ?? null,
    })),
  );
}

export async function deleteProject(id: string): Promise<void> {
  await removeRow("projects", id);
}

export async function saveTask(projectId: string, task: ProjectTask, sortOrder = 0): Promise<void> {
  await insertRows("project_tasks", [
    {
      id: task.id,
      project_id: projectId,
      title: task.title,
      is_done: task.done,
      due_date: task.dueDate,
      sort_order: sortOrder,
    },
  ]);
}

export async function deleteTask(taskId: string): Promise<void> {
  await removeRow("project_tasks", taskId);
}

export async function saveExpense(projectId: string, expense: ProjectExpense): Promise<void> {
  await insertRows("project_expenses", [
    {
      id: expense.id,
      project_id: projectId,
      concept: expense.concept,
      amount: expense.amount,
      expense_date: expense.date,
    },
  ]);
}

export async function deleteExpense(expenseId: string): Promise<void> {
  await removeRow("project_expenses", expenseId);
}

export async function saveDocument(projectId: string, document: ProjectDocument): Promise<void> {
  await insertRows("project_documents", [
    {
      id: document.id,
      project_id: projectId,
      name: document.name,
      doc_type: document.type,
      added_at: document.addedAt,
      file_url: document.fileUrl ?? null,
    },
  ]);
}

export async function deleteDocument(documentId: string): Promise<void> {
  await removeRow("project_documents", documentId);
}

/* ============================================================
   Gastos fijos de herramientas
   ============================================================ */

function fixedExpenseRow(expense: FixedExpense) {
  return {
    id: expense.id,
    name: expense.name,
    category: expense.category,
    amount: expense.amount,
    currency: expense.currency,
    billing_cycle: expense.billingCycle,
    renewal_date: expense.renewalDate,
    last_paid_date: expense.lastPaidDate || null,
    status: expense.status,
    payment_method: expense.paymentMethod,
    project_id: expense.projectId || null,
    notes: expense.notes,
  };
}

export async function saveFixedExpense(expense: FixedExpense): Promise<void> {
  await insertRows("fixed_expenses", [fixedExpenseRow(expense)]);
}

export async function deleteFixedExpense(id: string): Promise<void> {
  await removeRow("fixed_expenses", id);
}

export async function markFixedExpensePaid(
  id: string,
  lastPaidDate: string,
  nextRenewal: string,
): Promise<void> {
  const { error } = await supabase
    .from("fixed_expenses")
    .update({ last_paid_date: lastPaidDate, renewal_date: nextRenewal })
    .eq("id", id);
  fail(error);
}

/* ============================================================
   Soporte
   ============================================================ */

function ticketRow(ticket: SupportTicket) {
  return {
    id: ticket.id,
    code: ticket.code,
    subject: ticket.subject,
    customer_id: ticket.customerId ?? null,
    status: ticket.status,
    priority: ticket.priority,
    channel: ticket.channel,
    assignee: ticket.assignee,
    opened_at: ticket.openedAt,
    due_date: ticket.dueDate,
    description: ticket.description,
    resolution: ticket.resolution,
    updated_at: new Date().toISOString(),
    coverage: ticket.coverage,
    coverage_amount: ticket.coverageAmount,
    payment_id: ticket.paymentId ?? null,
  };
}

export async function saveTicket(ticket: SupportTicket): Promise<void> {
  await insertRows("support_tickets", [ticketRow(ticket)]);
}

export async function updateTicketStatus(id: string, status: SupportStatus): Promise<void> {
  const { error } = await supabase
    .from("support_tickets")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  fail(error);
}

export async function deleteTicket(id: string): Promise<void> {
  await removeRow("support_tickets", id);
}

/* ============================================================
   Cotizaciones
   ============================================================ */

function quoteRow(quote: Quote) {
  return {
    id: quote.id,
    code: quote.code,
    customer_id: quote.customerId,
    title: quote.title,
    quote_date: quote.quoteDate,
    valid_until: quote.validUntil,
    currency: quote.currency,
    status: quote.status,
    tax_rate: quote.taxRate,
    discount: quote.discount,
    items: quote.items,
    notes: quote.notes,
    terms: quote.terms,
    template_id: quote.templateId ?? null,
    payment_id: quote.paymentId ?? null,
  };
}

export async function saveQuote(quote: Quote): Promise<void> {
  await insertRows("quotes", [quoteRow(quote)]);
}

export async function deleteQuote(id: string): Promise<void> {
  const { error } = await supabase.from("quotes").delete().eq("id", id);
  fail(error);
}

/**
 * Aprueba la cotización, registra el cobro en Pagos y guarda una copia del PDF
 * en los documentos del proyecto del cliente, en una sola operación.
 */
export async function approveQuote(
  quote: Quote,
  payment: Payment,
  projectId?: string,
  document?: ProjectDocument,
): Promise<void> {
  await savePayment(payment);
  const { error } = await supabase
    .from("quotes")
    .update({ status: "aprobada", payment_id: payment.id })
    .eq("id", quote.id);
  fail(error);
  if (projectId && document) {
    await saveDocument(projectId, document);
  }
}

export async function updateQuoteStatus(id: string, status: Quote["status"]): Promise<void> {
  const { error } = await supabase.from("quotes").update({ status }).eq("id", id);
  fail(error);
}

function quoteTemplateRow(template: QuoteTemplate) {
  return {
    id: template.id,
    name: template.name,
    is_default: template.isDefault,
    company_name: template.companyName,
    company_tagline: template.companyTagline,
    company_tax_id: template.companyTaxId,
    company_email: template.companyEmail,
    company_phone: template.companyPhone,
    company_website: template.companyWebsite,
    company_address: template.companyAddress,
    tax_rate: template.taxRate,
    validity_days: template.validityDays,
    terms: template.terms,
    footer_note: template.footerNote,
  };
}

export async function saveQuoteTemplate(template: QuoteTemplate): Promise<void> {
  await insertRows("quote_templates", [quoteTemplateRow(template)]);
}

/* ============================================================
   Perfiles del panel (usuarios)
   ============================================================ */

export async function fetchProfiles(): Promise<ProfileRow[]> {
  const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: true });
  fail(error);
  return (data ?? []) as ProfileRow[];
}

export async function updateProfileRow(
  id: string,
  patch: { full_name?: string; role?: string; active?: boolean; permissions?: string[] },
): Promise<void> {
  const { error } = await supabase.from("profiles").update(patch).eq("id", id);
  fail(error);
}

export async function deleteProfileRow(id: string): Promise<void> {
  await removeRow("profiles", id);
}