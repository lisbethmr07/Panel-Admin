const currencyFormatterUSD = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const currencyFormatterUSDCents = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const currencyFormatterDOP = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const currencyFormatterDOPCents = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(value: number, withCents = false, currency: "USD" | "DOP" = "USD"): string {
  if (!Number.isFinite(value)) return "—";
  if (currency === "USD") {
    return withCents ? currencyFormatterUSDCents.format(value) : currencyFormatterUSD.format(Math.round(value));
  }
  return withCents ? currencyFormatterDOPCents.format(value) : currencyFormatterDOP.format(Math.round(value));
}

export function compactMoney(value: number, currency: "USD" | "DOP" = "USD"): string {
  const symbol = currency === "USD" ? "$" : "RD$";
  if (value >= 1000000) return `${symbol}${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${symbol}${(value / 1000).toFixed(1)}k`;
  return money(value, false, currency);
}

export function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function formatDate(value: string): string {
  if (!value) return "—";
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatShortDate(value: string): string {
  if (!value) return "—";
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
}

export const TODAY = "2026-12-12";

export function todayDate(): Date {
  return parseDate(TODAY);
}

export function daysBetween(from: string, to: string = TODAY): number {
  const start = parseDate(from).getTime();
  const end = parseDate(to).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function daysUntil(value: string): number {
  return daysBetween(TODAY, value);
}

export function relativeDay(value: string): string {
  const diff = daysUntil(value);
  if (diff === 0) return "hoy";
  if (diff === 1) return "mañana";
  if (diff === -1) return "ayer";
  if (diff > 1) return `en ${diff} días`;
  return `hace ${Math.abs(diff)} días`;
}

export function toMonthLabel(monthIndex: number): string {
  const date = new Date(2026, monthIndex, 1);
  return date.toLocaleDateString("es-ES", { month: "short" });
}

export function isoDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addMonthsToIso(value: string, months: number): string {
  const date = parseDate(value);
  const day = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < day) date.setDate(0);
  return isoDate(date);
}

export function slugId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}