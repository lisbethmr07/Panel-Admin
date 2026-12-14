import type {
  Contact,
  Customer,
  FixedExpense,
  NexoraData,
  Payment,
  PaymentStatus,
  Project,
  ProjectDocument,
  ProjectExpense,
  ProjectTask,
  Quote,
  QuoteStatus,
  QuoteTemplate,
  Subscription,
  SupportStatus,
  SupportTicket,
} from "@/lib/nexora/types";

export interface NexoraContextValue {
  data: NexoraData;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  addSubscription: (subscription: Subscription) => void;
  updateSubscription: (subscription: Subscription) => void;
  deleteSubscription: (id: string) => void;
  addPayment: (payment: Payment) => void;
  updatePayment: (payment: Payment) => void;
  setPaymentStatus: (id: string, status: PaymentStatus) => void;
  deletePayment: (id: string) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  upsertContact: (customerId: string, contact: Contact) => void;
  deleteContact: (customerId: string, contactId: string) => void;
  addCustomerNote: (customerId: string, body: string, author: string) => void;
  deleteCustomerNote: (customerId: string, noteId: string) => void;
  addProject: (project: Project) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  addExpense: (projectId: string, expense: ProjectExpense) => void;
  updateExpense: (projectId: string, expense: ProjectExpense) => void;
  deleteExpense: (projectId: string, expenseId: string) => void;
  addTask: (projectId: string, task: ProjectTask) => void;
  updateTask: (projectId: string, task: ProjectTask) => void;
  deleteTask: (projectId: string, taskId: string) => void;
  toggleTask: (projectId: string, taskId: string) => void;
  addDocument: (projectId: string, document: ProjectDocument) => void;
  deleteDocument: (projectId: string, documentId: string) => void;
  addFixedExpense: (expense: FixedExpense) => void;
  updateFixedExpense: (expense: FixedExpense) => void;
  deleteFixedExpense: (id: string) => void;
  /** Cubre el ciclo actual y adelanta la fecha del próximo cobro. */
  payFixedExpense: (id: string) => void;
  addTicket: (ticket: SupportTicket) => void;
  updateTicket: (ticket: SupportTicket) => void;
  /** Registra un ticket y, si aplica, su cobro de soporte puntual. */
  registerTicket: (ticket: SupportTicket, payment?: Payment) => void;
  /** Actualiza un ticket y sincroniza el cobro asociado. */
  editTicket: (ticket: SupportTicket, payment?: Payment, removePaymentId?: string) => void;
  setTicketStatus: (id: string, status: SupportStatus) => void;
  deleteTicket: (id: string) => void;
  addQuote: (quote: Quote) => void;
  updateQuote: (quote: Quote) => void;
  deleteQuote: (id: string) => void;
  setQuoteStatus: (id: string, status: QuoteStatus) => void;
  /** Aprueba la cotización y genera el cobro correspondiente en Pagos. */
  approveQuote: (id: string) => void;
  saveQuoteTemplate: (template: QuoteTemplate) => void;
  customerById: (id: string) => Customer | undefined;
}
