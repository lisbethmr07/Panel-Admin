import Card, { CardHeader } from "@/components/base/Card";
import { computeArr, computeMrr, monthlyEquivalent, subscriptionMrrBreakdown } from "@/lib/nexora/calc";
import { money } from "@/lib/nexora/format";
import type { Customer, Subscription } from "@/lib/nexora/types";

interface MrrPanelProps {
  subscriptions: Subscription[];
  customers: Customer[];
}

export default function MrrPanel({ subscriptions, customers }: MrrPanelProps) {
  const mrr = computeMrr(subscriptions);
  const arr = computeArr(subscriptions);
  const breakdown = subscriptionMrrBreakdown(subscriptions);

  const topClients = customers
    .map((customer) => {
      const total = subscriptions
        .filter((sub) => sub.customerId === customer.id && sub.status === "activa")
        .reduce((sum, sub) => sum + monthlyEquivalent(sub), 0);
      return { id: customer.id, company: customer.company, total };
    })
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const maxTotal = topClients[0]?.total || 1;
  const soporteShare = mrr > 0 ? Math.round((breakdown.soporte / mrr) * 100) : 0;

  return (
    <Card>
      <CardHeader
        title="Ingreso recurrente"
        subtitle="Los planes anuales se normalizan dividiendo el monto entre 12."
        action={
          <span className="rounded-full bg-primary-100 px-2.5 py-1 text-[11px] font-medium text-primary-800">
            ARR {money(arr)}
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-md bg-foreground-950 px-4 py-4 text-background-100">
          <p className="text-[11px] uppercase tracking-[0.12em] text-background-500">MRR</p>
          <p className="mt-2 font-heading text-3xl font-semibold text-background-50">{money(mrr)}</p>
          <p className="mt-1 text-[11px] text-background-400">
            {breakdown.soporteCount + breakdown.plataformaCount} suscripciones activas
          </p>
        </div>
        <div className="rounded-md border border-background-200 bg-background-100 px-4 py-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-foreground-500">Distribución</p>
          <div className="mt-3 space-y-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] text-foreground-600">
                <span>Plataforma</span>
                <span className="font-medium text-foreground-900">{money(breakdown.plataforma)}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-background-300">
                <div
                  className="h-full rounded-full bg-primary-500"
                  style={{ width: `${100 - soporteShare}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] text-foreground-600">
                <span>Soporte</span>
                <span className="font-medium text-foreground-900">{money(breakdown.soporte)}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-background-300">
                <div className="h-full rounded-full bg-accent-500" style={{ width: `${soporteShare}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
          Mayores aportes al MRR
        </p>
        <ul className="space-y-2.5">
          {topClients.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <span className="w-36 shrink-0 truncate text-[12px] text-foreground-700">{item.company}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-200">
                <span
                  className="block h-full rounded-full bg-secondary-500"
                  style={{ width: `${Math.max((item.total / maxTotal) * 100, 4)}%` }}
                />
              </span>
              <span className="w-16 shrink-0 text-right text-[12px] font-medium text-foreground-900">
                {money(item.total)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}