import { useState } from "react";
import { Payment } from "@/lib/nexora/types";
import {
  revenueByMonth,
  revenueYearToDate,
  totalPendingRevenue,
  totalOverdueRevenue,
  monthlyRevenueBreakdown,
  averageMonthlyRevenue,
} from "@/lib/nexora/revenueCalc";
import { money, TODAY } from "@/lib/nexora/format";
import Card, { CardHeader } from "@/components/base/Card";
import StatCard from "@/components/base/StatCard";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import Button from "@/components/base/Button";

interface RevenueOverviewProps {
  payments: Payment[];
}

export default function RevenueOverview({ payments }: RevenueOverviewProps) {
  const [currency, setCurrency] = useState<"USD" | "DOP">("USD");
  
  const currentMonth = TODAY.substring(0, 7);
  const monthRevenue = revenueByMonth(payments, currentMonth, currency);
  const yearRevenue = revenueYearToDate(payments, currency);
  const pendingRevenue = totalPendingRevenue(payments, currency);
  const overdueRevenue = totalOverdueRevenue(payments, currency);
  const avgMonthly = averageMonthlyRevenue(payments, currency);
  const monthlyBreakdown = monthlyRevenueBreakdown(payments, currency);

  return (
    <>
      {/* Selector de moneda */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground-900">Ingresos y Pagos</h3>
          <p className="text-sm text-foreground-500">Monitorea el flujo de ingresos en tiempo real</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={currency === "USD" ? "primary" : "outline"}
            size="sm"
            onClick={() => setCurrency("USD")}
          >
            USD
          </Button>
          <Button
            variant={currency === "DOP" ? "primary" : "outline"}
            size="sm"
            onClick={() => setCurrency("DOP")}
          >
            DOP
          </Button>
        </div>
      </div>

      {/* Resumen rápido */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Ingresos este mes"
          value={money(monthRevenue, false, currency)}
          hint={`Pagos confirmados en ${currentMonth}`}
          icon="ri-money-dollar-circle-line"
          tone="primary"
        />
        <StatCard
          label="Ingresos del año"
          value={money(yearRevenue, false, currency)}
          hint={`Total acumulado en ${TODAY.substring(0, 4)}`}
          icon="ri-line-chart-line"
          tone="accent"
        />
        <StatCard
          label="Pendiente por cobrar"
          value={money(pendingRevenue, false, currency)}
          hint="Pagos no pagados aún"
          icon="ri-time-line"
          tone="secondary"
        />
        <StatCard
          label="Vencido por cobrar"
          value={money(overdueRevenue, false, currency)}
          hint="Pagos con fecha vencida"
          icon="ri-alert-line"
        />
      </div>

      {/* Desglose mensual */}
      <div className="mt-4">
        <Card>
          <CardHeader
            title="Ingresos mensuales"
            subtitle={`Desglose de pagos confirmados en ${TODAY.substring(0, 4)}`}
          />
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="monthLabel"
                tick={{ fill: "#6b7280", fontSize: 12 }}
              />
              <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "0.375rem",
                }}
                formatter={(value: number) => money(value, false, currency)}
              />
              <Legend />
              <Bar dataKey="revenue" fill="#3b82f6" name="Ingresos" />
            </BarChart>
          </ResponsiveContainer>

          {/* Tabla de detalles */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-t border-b border-background-200">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-foreground-700">Mes</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground-700">Ingresos</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground-700">% del año</th>
                </tr>
              </thead>
              <tbody>
                {monthlyBreakdown.map((m) => (
                  <tr key={m.month} className="border-b border-background-100 hover:bg-background-50">
                    <td className="px-4 py-2 text-foreground-900">{m.monthLabel}</td>
                    <td className="px-4 py-2 text-right font-medium text-foreground-900">
                      {money(m.revenue, false, currency)}
                    </td>
                    <td className="px-4 py-2 text-right text-foreground-500">
                      {yearRevenue > 0 ? ((m.revenue / yearRevenue) * 100).toFixed(1) : "0"}%
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-background-300 bg-background-50 font-bold">
                  <td className="px-4 py-2 text-foreground-900">Total</td>
                  <td className="px-4 py-2 text-right text-foreground-900">{money(yearRevenue, false, currency)}</td>
                  <td className="px-4 py-2 text-right text-foreground-500">100%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Promedio */}
          <div className="mt-4 p-3 bg-primary-50 border border-primary-200 rounded">
            <p className="text-sm text-foreground-600">
              <span className="font-semibold">Promedio mensual:</span> {money(avgMonthly)}
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
