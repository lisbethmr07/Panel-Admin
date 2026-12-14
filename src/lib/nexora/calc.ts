import type {
  FixedExpense,
  Payment,
  Project,
  Quote,
  Subscription,
  SubscriptionStatus,
} from "@/lib/nexora/types";
import { daysUntil } from "@/lib/nexora/format";

/** Convierte cualquier plan a su equivalente mensual. Anual = monto / 12. */
export function monthlyEquivalent(subscription: Subscription): number {
  return subscription.billingCycle === "anual"
    ? subscription.amount / 12
    : subscription.amount;
}

export function annualEquivalent(subscription: Subscription): number {
  return monthlyEquivalent(subscription) * 12;
}

/** MRR: suma de suscripciones activas normalizadas a mes. */
export function computeMrr(subscriptions: Subscription[]): number {
  return subscriptions
    .filter((item) => item.status === "activa")
    .reduce((total, item) => total + monthlyEquivalent(item), 0);
}

/** ARR = MRR × 12. */
export function computeArr(subscriptions: Subscription[]): number {
  return computeMrr(subscriptions) * 12;
}

export function countByStatus(subscriptions: Subscription[], status: SubscriptionStatus): number {
  return subscriptions.filter((item) => item.status === status).length;
}

export function upcomingRenewals(subscriptions: Subscription[], withinDays = 30): Subscription[] {
  return subscriptions
    .filter((item) => item.status === "activa" || item.status === "pendiente")
    .filter((item) => {
      const diff = daysUntil(item.nextRenewal);
      return diff >= 0 && diff <= withinDays;
    })
    .sort((a, b) => daysUntil(a.nextRenewal) - daysUntil(b.nextRenewal));
}

export function overduePayments(payments: Payment[]): Payment[] {
  return payments
    .filter((item) => item.status === "vencido")
    .sort((a, b) => daysUntil(a.date) - daysUntil(b.date));
}

export function pendingPayments(payments: Payment[]): Payment[] {
  return payments
    .filter((item) => item.status === "pendiente")
    .sort((a, b) => daysUntil(a.date) - daysUntil(b.date));
}

export function collectedThisMonth(payments: Payment[], monthPrefix = "2026-12"): number {
  return payments
    .filter((item) => item.status === "pagado" && item.date.startsWith(monthPrefix))
    .reduce((total, item) => total + item.amount, 0);
}

export interface ProjectSplit {
  net: number;
  totalExpenses: number;
  shares: { label: string; amount: number }[];
  externalShare: number;
  externalDeveloper?: string;
}

/**
 * Regla de negocio Nexora:
 * - Jose Omar / Lisbeth: neto = contrato − gastos directos, repartido en 3 partes iguales.
 * - Con desarrollador externo: 25% del neto para el desarrollador, resto para Nexora.
 */
export function computeProjectSplit(project: Project): ProjectSplit {
  const totalExpenses = project.expenses.reduce((sum, item) => sum + item.amount, 0);
  const net = Math.max(project.contractAmount - totalExpenses, 0);

  if (project.model === "externo") {
    const externalShare = net * 0.25;
    return {
      net,
      totalExpenses,
      externalShare,
      externalDeveloper: project.externalDeveloper,
      shares: [
        { label: project.externalDeveloper || "Desarrollador externo", amount: externalShare },
        { label: "Nexora", amount: net - externalShare },
      ],
    };
  }

  const third = net / 3;
  return {
    net,
    totalExpenses,
    externalShare: 0,
    shares: [
      { label: "Jose Omar", amount: third },
      { label: "Lisbeth", amount: third },
      { label: "Nexora", amount: net - third * 2 },
    ],
  };
}

export function activeProjectCount(projects: Project[]): number {
  return projects.filter((item) => item.status === "en_curso" || item.status === "en_revision").length;
}

export function upcomingDeliveries(projects: Project[], withinDays = 45): Project[] {
  return projects
    .filter((item) => item.status !== "completado" && item.status !== "pausado")
    .filter((item) => {
      const diff = daysUntil(item.dueDate);
      return diff >= 0 && diff <= withinDays;
    })
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate));
}

/** Convierte el costo de una herramienta a su equivalente mensual. */
export function monthlyFixedExpense(expense: FixedExpense): number {
  return expense.billingCycle === "anual" ? expense.amount / 12 : expense.amount;
}

/** Costo fijo mensual de todas las herramientas activas. */
export function computeFixedMonthly(expenses: FixedExpense[]): number {
  return expenses
    .filter((item) => item.status === "activa")
    .reduce((sum, item) => sum + monthlyFixedExpense(item), 0);
}

/** Costo fijo anualizado de las herramientas activas. */
export function computeFixedAnnual(expenses: FixedExpense[]): number {
  return computeFixedMonthly(expenses) * 12;
}

export function activeFixedExpenseCount(expenses: FixedExpense[]): number {
  return expenses.filter((item) => item.status === "activa").length;
}

/** Herramienta activa con el cobro más próximo. */
export function nextFixedExpense(expenses: FixedExpense[]): FixedExpense | undefined {
  return expenses
    .filter((item) => item.status === "activa")
    .slice()
    .sort((a, b) => daysUntil(a.renewalDate) - daysUntil(b.renewalDate))[0];
}

/** Herramientas activas que se cobran dentro del rango indicado. */
export function upcomingFixedExpenses(expenses: FixedExpense[], withinDays = 30): FixedExpense[] {
  return expenses
    .filter((item) => item.status === "activa")
    .filter((item) => {
      const diff = daysUntil(item.renewalDate);
      return diff >= 0 && diff <= withinDays;
    })
    .sort((a, b) => daysUntil(a.renewalDate) - daysUntil(b.renewalDate));
}

export function subscriptionMrrBreakdown(subscriptions: Subscription[]) {
  const active = subscriptions.filter((item) => item.status === "activa");
  const soporte = active.filter((item) => item.service === "soporte");
  const plataforma = active.filter((item) => item.service === "plataforma");
  return {
    soporte: soporte.reduce((sum, item) => sum + monthlyEquivalent(item), 0),
    plataforma: plataforma.reduce((sum, item) => sum + monthlyEquivalent(item), 0),
    soporteCount: soporte.length,
    plataformaCount: plataforma.length,
  };
}

export interface QuoteTotals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

/** Totales de una cotización: subtotal − descuento + impuesto. */
export function computeQuoteTotals(quote: Pick<Quote, "items" | "discount" | "taxRate">): QuoteTotals {
  const subtotal = quote.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const discount = Math.min(Math.max(quote.discount, 0), subtotal);
  const taxable = Math.max(subtotal - discount, 0);
  const tax = taxable * (Math.max(quote.taxRate, 0) / 100);
  return { subtotal, discount, tax, total: taxable + tax };
}

/** Genera el siguiente folio consecutivo del año. Ej. COT-2026-044. */
export function nextQuoteCode(quotes: Quote[], year = new Date().getFullYear()): string {
  const prefix = `COT-${year}-`;
  const highest = quotes
    .filter((quote) => quote.code.startsWith(prefix))
    .reduce((max, quote) => {
      const sequence = Number(quote.code.slice(prefix.length));
      return Number.isFinite(sequence) && sequence > max ? sequence : max;
    }, 0);
  return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}

/** Suma de cotizaciones aprobadas (monto cerrado). */
export function approvedQuoteTotal(quotes: Quote[]): number {
  return quotes
    .filter((quote) => quote.status === "aprobada")
    .reduce((sum, quote) => sum + computeQuoteTotals(quote).total, 0);
}

/** Cotizaciones enviadas que aún esperan respuesta del cliente. */
export function quotesAwaitingResponse(quotes: Quote[]): Quote[] {
  return quotes.filter((quote) => quote.status === "enviada");
}