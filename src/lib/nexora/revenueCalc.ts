import { Payment } from "@/lib/nexora/types";
import { TODAY } from "@/lib/nexora/format";

/**
 * Calcula ingresos pagados en un mes específico
 */
export function revenueByMonth(payments: Payment[], monthPrefix: string): number {
  return payments
    .filter((item) => item.status === "pagado" && item.paymentDate.startsWith(monthPrefix))
    .reduce((total, item) => total + item.amount, 0);
}

/**
 * Calcula ingresos totales del año actual
 */
export function revenueYearToDate(payments: Payment[]): number {
  const year = TODAY.substring(0, 4);
  return payments
    .filter((item) => item.status === "pagado" && item.paymentDate.startsWith(year))
    .reduce((total, item) => total + item.amount, 0);
}

/**
 * Calcula total pendiente por cobrar (pagos no pagados)
 */
export function totalPendingRevenue(payments: Payment[]): number {
  return payments
    .filter((item) => item.status === "pendiente")
    .reduce((total, item) => total + item.amount, 0);
}

/**
 * Calcula total de pagos vencidos
 */
export function totalOverdueRevenue(payments: Payment[]): number {
  return payments
    .filter((item) => item.status === "vencido")
    .reduce((total, item) => total + item.amount, 0);
}

/**
 * Obtiene el desglose de ingresos por mes del año actual
 */
export function monthlyRevenueBreakdown(payments: Payment[]): Array<{
  month: string;
  monthLabel: string;
  revenue: number;
}> {
  const year = TODAY.substring(0, 4);
  const months = [
    { month: "01", label: "Enero" },
    { month: "02", label: "Febrero" },
    { month: "03", label: "Marzo" },
    { month: "04", label: "Abril" },
    { month: "05", label: "Mayo" },
    { month: "06", label: "Junio" },
    { month: "07", label: "Julio" },
    { month: "08", label: "Agosto" },
    { month: "09", label: "Septiembre" },
    { month: "10", label: "Octubre" },
    { month: "11", label: "Noviembre" },
    { month: "12", label: "Diciembre" },
  ];

  return months.map((m) => ({
    month: m.month,
    monthLabel: m.label,
    revenue: revenueByMonth(payments, `${year}-${m.month}`),
  }));
}

/**
 * Calcula el promedio de ingresos mensuales
 */
export function averageMonthlyRevenue(payments: Payment[]): number {
  const breakdown = monthlyRevenueBreakdown(payments);
  const totalWithRevenue = breakdown.filter((m) => m.revenue > 0).length;
  if (totalWithRevenue === 0) return 0;
  const total = breakdown.reduce((sum, m) => sum + m.revenue, 0);
  return total / 12; // Promedio sobre los 12 meses del año
}
