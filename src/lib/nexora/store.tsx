import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import * as api from "@/lib/nexora/api";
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
import { addMonthsToIso, TODAY } from "@/lib/nexora/format";
import { computeQuoteTotals } from "@/lib/nexora/calc";
import { quotePdfDataUri } from "@/lib/nexora/quotePdf";
import { NexoraContext } from "./storeContext";
import type { NexoraContextValue } from "./storeTypes";

const emptyData: NexoraData = {
  customers: [],
  subscriptions: [],
  payments: [],
  projects: [],
  fixedExpenses: [],
  tickets: [],
  quotes: [],
  quoteTemplates: [],
};

function noteId(): string {
  return `note-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function NexoraProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<NexoraData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setError("");
      const next = await api.loadNexoraData();
      setData(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos cargar la información del panel.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const run = useCallback(
    async (action: () => Promise<void>) => {
      try {
        setError("");
        await action();
      } catch (err) {
        setError(err instanceof Error ? err.message : "No pudimos guardar los cambios.");
      } finally {
        await reload();
      }
    },
    [reload],
  );

  /* ---------------- Clientes ---------------- */

  const addCustomer = useCallback((customer: Customer) => void run(() => api.saveCustomer(customer)), [run]);
  const updateCustomer = useCallback((customer: Customer) => void run(() => api.saveCustomer(customer)), [run]);
  const deleteCustomer = useCallback((id: string) => void run(() => api.deleteCustomer(id)), [run]);

  const upsertContact = useCallback(
    (customerId: string, contact: Contact) => void run(() => api.saveContact(customerId, contact)),
    [run],
  );

  const deleteContact = useCallback(
    (customerId: string, contactId: string) => {
      void customerId;
      void run(() => api.deleteContact(contactId));
    },
    [run],
  );

  const addCustomerNote = useCallback(
    (customerId: string, body: string, author: string) =>
      void run(() =>
        api.saveCustomerNote(customerId, {
          id: noteId(),
          date: new Date().toISOString().slice(0, 10),
          author,
          body,
        }),
      ),
    [run],
  );

  const deleteCustomerNote = useCallback(
    (customerId: string, noteId: string) => {
      void customerId;
      void run(() => api.deleteCustomerNote(noteId));
    },
    [run],
  );

  /* ---------------- Suscripciones ---------------- */

  const addSubscription = useCallback(
    (subscription: Subscription) => void run(() => api.saveSubscription(subscription)),
    [run],
  );
  const updateSubscription = useCallback(
    (subscription: Subscription) => void run(() => api.saveSubscription(subscription)),
    [run],
  );
  const deleteSubscription = useCallback((id: string) => void run(() => api.deleteSubscription(id)), [run]);

  /* ---------------- Pagos ---------------- */

  const addPayment = useCallback((payment: Payment) => void run(() => api.savePayment(payment)), [run]);
  const updatePayment = useCallback((payment: Payment) => void run(() => api.savePayment(payment)), [run]);
  const setPaymentStatus = useCallback(
    (id: string, status: PaymentStatus) => void run(() => api.updatePaymentStatus(id, status)),
    [run],
  );
  const deletePayment = useCallback((id: string) => void run(() => api.deletePayment(id)), [run]);

  /* ---------------- Proyectos ---------------- */

  const addProject = useCallback((project: Project) => void run(() => api.saveProject(project)), [run]);
  const updateProject = useCallback((project: Project) => void run(() => api.saveProject(project)), [run]);
  const deleteProject = useCallback((id: string) => void run(() => api.deleteProject(id)), [run]);

  const addExpense = useCallback(
    (projectId: string, expense: ProjectExpense) => void run(() => api.saveExpense(projectId, expense)),
    [run],
  );
  const updateExpense = useCallback(
    (projectId: string, expense: ProjectExpense) => void run(() => api.saveExpense(projectId, expense)),
    [run],
  );
  const deleteExpense = useCallback(
    (projectId: string, expenseId: string) => {
      void projectId;
      void run(() => api.deleteExpense(expenseId));
    },
    [run],
  );

  const addTask = useCallback((projectId: string, task: ProjectTask) => void run(() => api.saveTask(projectId, task)), [run]);
  const updateTask = useCallback(
    (projectId: string, task: ProjectTask) => void run(() => api.saveTask(projectId, task)),
    [run],
  );
  const deleteTask = useCallback(
    (projectId: string, taskId: string) => {
      void projectId;
      void run(() => api.deleteTask(taskId));
    },
    [run],
  );

  const toggleTask = useCallback(
    (projectId: string, taskId: string) => {
      const project = data.projects.find((item) => item.id === projectId);
      const task = project?.tasks.find((item) => item.id === taskId);
      if (!task) return;
      void run(() => api.saveTask(projectId, { ...task, done: !task.done }));
    },
    [data.projects, run],
  );

  const addDocument = useCallback(
    (projectId: string, document: ProjectDocument) => void run(() => api.saveDocument(projectId, document)),
    [run],
  );
  const deleteDocument = useCallback(
    (projectId: string, documentId: string) => {
      void projectId;
      void run(() => api.deleteDocument(documentId));
    },
    [run],
  );

  /* ---------------- Gastos fijos ---------------- */

  const addFixedExpense = useCallback(
    (expense: FixedExpense) => void run(() => api.saveFixedExpense(expense)),
    [run],
  );
  const updateFixedExpense = useCallback(
    (expense: FixedExpense) => void run(() => api.saveFixedExpense(expense)),
    [run],
  );
  const deleteFixedExpense = useCallback((id: string) => void run(() => api.deleteFixedExpense(id)), [run]);
  const payFixedExpense = useCallback(
    (id: string) => {
      const expense = data.fixedExpenses.find((item) => item.id === id);
      if (!expense) return;
      const months = expense.billingCycle === "anual" ? 12 : 1;
      const paidOn = expense.renewalDate || TODAY;
      const nextRenewal = addMonthsToIso(paidOn, months);
      void run(() => api.markFixedExpensePaid(id, paidOn, nextRenewal));
    },
    [data.fixedExpenses, run],
  );

  /* ---------------- Soporte ---------------- */

  const addTicket = useCallback((ticket: SupportTicket) => void run(() => api.saveTicket(ticket)), [run]);
  const updateTicket = useCallback((ticket: SupportTicket) => void run(() => api.saveTicket(ticket)), [run]);
  const registerTicket = useCallback(
    (ticket: SupportTicket, payment?: Payment) =>
      void run(async () => {
        await api.saveTicket(ticket);
        if (payment) await api.savePayment(payment);
      }),
    [run],
  );
  const editTicket = useCallback(
    (ticket: SupportTicket, payment?: Payment, removePaymentId?: string) =>
      void run(async () => {
        await api.saveTicket(ticket);
        if (payment) await api.savePayment(payment);
        if (removePaymentId) await api.deletePayment(removePaymentId);
      }),
    [run],
  );
  const setTicketStatus = useCallback(
    (id: string, status: SupportStatus) => void run(() => api.updateTicketStatus(id, status)),
    [run],
  );
  const deleteTicket = useCallback((id: string) => void run(() => api.deleteTicket(id)), [run]);

  /* ---------------- Cotizaciones ---------------- */

  const addQuote = useCallback((quote: Quote) => void run(() => api.saveQuote(quote)), [run]);
  const updateQuote = useCallback((quote: Quote) => void run(() => api.saveQuote(quote)), [run]);
  const deleteQuote = useCallback((id: string) => void run(() => api.deleteQuote(id)), [run]);
  const setQuoteStatus = useCallback(
    (id: string, status: QuoteStatus) => void run(() => api.updateQuoteStatus(id, status)),
    [run],
  );

  const approveQuote = useCallback(
    (id: string) => {
      const quote = data.quotes.find((item) => item.id === id);
      if (!quote || quote.status === "aprobada") return;
      const totals = computeQuoteTotals(quote);
      const payment: Payment = {
        id: quote.paymentId ?? `pay-${quote.id}`,
        customerId: quote.customerId,
        concept: `${quote.title} — ${quote.code}`,
        amount: Math.round(totals.total * 100) / 100,
        currency: quote.currency,
        date: TODAY,
        periodStart: quote.quoteDate,
        periodEnd: quote.validUntil,
        status: "pendiente",
        reference: quote.code,
        processorUrl: "",
      };

      /* Copia del PDF en los documentos del proyecto del cliente. */
      const template =
        data.quoteTemplates.find((item) => item.id === quote.templateId) ??
        data.quoteTemplates.find((item) => item.isDefault) ??
        data.quoteTemplates[0];
      const customer = data.customers.find((item) => item.id === quote.customerId);
      const project = data.projects
        .filter((item) => item.customerId === quote.customerId)
        .slice()
        .sort((a, b) => (a.startDate < b.startDate ? 1 : -1))[0];
      const documentName = `${quote.code}.pdf`;
      let document: ProjectDocument | undefined;

      if (project && !project.documents.some((item) => item.name === documentName)) {
        try {
          document = {
            id: `doc-${quote.id}`,
            name: documentName,
            type: "Propuesta",
            addedAt: TODAY,
            fileUrl: quotePdfDataUri({ quote, customer, template }),
          };
        } catch {
          document = undefined;
        }
      }

      void run(() => api.approveQuote(quote, payment, project?.id, document));
    },
    [data.quotes, data.projects, data.customers, data.quoteTemplates, run],
  );

  const saveQuoteTemplate = useCallback(
    (template: QuoteTemplate) => void run(() => api.saveQuoteTemplate(template)),
    [run],
  );

  const customerById = useCallback(
    (id: string) => data.customers.find((item) => item.id === id),
    [data.customers],
  );

  const value = useMemo(
    () => ({
      data,
      loading,
      error,
      reload,
      addSubscription,
      updateSubscription,
      deleteSubscription,
      addPayment,
      updatePayment,
      setPaymentStatus,
      deletePayment,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      upsertContact,
      deleteContact,
      addCustomerNote,
      deleteCustomerNote,
      addProject,
      updateProject,
      deleteProject,
      addExpense,
      updateExpense,
      deleteExpense,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addDocument,
      deleteDocument,
      addFixedExpense,
      updateFixedExpense,
      deleteFixedExpense,
      payFixedExpense,
      addTicket,
      updateTicket,
      registerTicket,
      editTicket,
      setTicketStatus,
      deleteTicket,
      addQuote,
      updateQuote,
      deleteQuote,
      setQuoteStatus,
      approveQuote,
      saveQuoteTemplate,
      customerById,
    }),
    [
      data,
      loading,
      error,
      reload,
      addSubscription,
      updateSubscription,
      deleteSubscription,
      addPayment,
      updatePayment,
      setPaymentStatus,
      deletePayment,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      upsertContact,
      deleteContact,
      addCustomerNote,
      deleteCustomerNote,
      addProject,
      updateProject,
      deleteProject,
      addExpense,
      updateExpense,
      deleteExpense,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addDocument,
      deleteDocument,
      addFixedExpense,
      updateFixedExpense,
      deleteFixedExpense,
      payFixedExpense,
      addTicket,
      updateTicket,
      registerTicket,
      editTicket,
      setTicketStatus,
      deleteTicket,
      addQuote,
      updateQuote,
      deleteQuote,
      setQuoteStatus,
      approveQuote,
      saveQuoteTemplate,
      customerById,
    ],
  );

  return <NexoraContext.Provider value={value}>{children}</NexoraContext.Provider>;
}

// Re-export from storeHook for backward compatibility
// eslint-disable-next-line react-refresh/only-export-components
export { useNexora } from "./storeHook";