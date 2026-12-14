export interface ExchangeRate {
  from: "USD" | "DOP";
  to: "USD" | "DOP";
  rate: number;
  timestamp: string;
  source: "manual" | "api";
}

const STORAGE_KEY = "nexora_exchange_rates";
const API_KEY = "fxapi"; // Placeholder, puedes usar exchangerate-api.com si lo deseas

export function getStoredExchangeRates(): ExchangeRate[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveExchangeRates(rates: ExchangeRate[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rates));
}

export function getCurrentRate(from: "USD" | "DOP", to: "USD" | "DOP"): number {
  if (from === to) return 1;

  const rates = getStoredExchangeRates();
  const rate = rates.find((r) => r.from === from && r.to === to);

  if (rate) return rate.rate;

  // Fallback: si no hay tasa manual, usar valores por defecto
  if (from === "USD" && to === "DOP") return 58.5;
  if (from === "DOP" && to === "USD") return 1 / 58.5;

  return 1;
}

export function setManualRate(from: "USD" | "DOP", to: "USD" | "DOP", rate: number): void {
  const rates = getStoredExchangeRates();
  const index = rates.findIndex((r) => r.from === from && r.to === to);

  const newRate: ExchangeRate = {
    from,
    to,
    rate,
    timestamp: new Date().toISOString(),
    source: "manual",
  };

  if (index >= 0) {
    rates[index] = newRate;
  } else {
    rates.push(newRate);
  }

  saveExchangeRates(rates);
}

export function convert(amount: number, from: "USD" | "DOP", to: "USD" | "DOP"): number {
  if (from === to) return amount;
  const rate = getCurrentRate(from, to);
  return Number((amount * rate).toFixed(2));
}

export function formatCurrency(amount: number, currency: "USD" | "DOP"): string {
  const symbol = currency === "USD" ? "$" : "RD$";
  const formatted = new Intl.NumberFormat("es-DO", {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${symbol} ${formatted}`;
}

export function getCurrencySymbol(currency: "USD" | "DOP"): string {
  return currency === "USD" ? "$" : "RD$";
}

export function getCurrencyLabel(currency: "USD" | "DOP"): string {
  return currency === "USD" ? "USD (Dólares)" : "DOP (Pesos Dominicanos)";
}
