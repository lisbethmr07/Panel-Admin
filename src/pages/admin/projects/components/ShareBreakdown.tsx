import { computeProjectSplit } from "@/lib/nexora/calc";
import { money } from "@/lib/nexora/format";
import type { Project } from "@/lib/nexora/types";

export default function ShareBreakdown({ project }: { project: Project }) {
  const split = computeProjectSplit(project);

  return (
    <div className="rounded-md border border-background-200 bg-background-100 p-3">
      <div className="space-y-1.5 text-[12px]">
        <div className="flex items-center justify-between text-foreground-600">
          <span>Monto del contrato</span>
          <span className="font-medium text-foreground-900">{money(project.contractAmount)}</span>
        </div>
        <div className="flex items-center justify-between text-foreground-600">
          <span>Gastos directos</span>
          <span className="font-medium text-primary-700">− {money(split.totalExpenses)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-background-300 pt-1.5 text-foreground-800">
          <span className="font-medium">Monto neto</span>
          <span className="font-heading text-sm font-semibold text-foreground-950">{money(split.net)}</span>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5 border-t border-dashed border-background-300 pt-2.5">
        {split.shares.map((share) => (
          <li key={share.label} className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-1.5 text-foreground-600">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  share.label === "Nexora" ? "bg-primary-500" : "bg-accent-500"
                }`}
              />
              {share.label}
            </span>
            <span className="font-medium text-foreground-900">{money(share.amount)}</span>
          </li>
        ))}
      </ul>

      <p className="mt-2.5 text-[10px] leading-relaxed text-foreground-500">
        {project.model === "externo"
          ? "25% del neto para el desarrollador externo, pagadero al completar y entregar. El resto queda para Nexora."
          : "El neto se reparte en partes iguales entre Jose Omar, Lisbeth y Nexora."}
      </p>
    </div>
  );
}