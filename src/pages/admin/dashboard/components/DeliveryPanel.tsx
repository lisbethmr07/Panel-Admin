import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Card, { CardHeader } from "@/components/base/Card";
import { computeProjectSplit } from "@/lib/nexora/calc";
import { formatDate, money, relativeDay } from "@/lib/nexora/format";
import { projectStatusMeta } from "@/lib/nexora/status";
import type { Customer, Project } from "@/lib/nexora/types";

interface DeliveryPanelProps {
  projects: Project[];
  customers: Customer[];
}

export default function DeliveryPanel({ projects, customers }: DeliveryPanelProps) {
  return (
    <Card>
      <CardHeader
        title="Proyectos activos y entregas"
        subtitle="Trabajo en curso y fechas de entrega comprometidas."
        action={
          <Link
            to="/proyectos"
            className="whitespace-nowrap text-[11px] font-medium text-primary-700 hover:text-primary-800"
          >
            Ver proyectos
          </Link>
        }
      />
      <ul className="space-y-3">
        {projects.map((project) => {
          const done = project.tasks.filter((task) => task.done).length;
          const progress = project.tasks.length > 0 ? Math.round((done / project.tasks.length) * 100) : 0;
          const split = computeProjectSplit(project);
          const client = customers.find((item) => item.id === project.customerId);
          return (
            <li key={project.id} className="rounded-md border border-background-200 bg-background-100 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-foreground-900">{project.name}</p>
                  <p className="truncate text-[11px] text-foreground-500">{client?.company ?? "Cliente"}</p>
                </div>
                <Badge tone={projectStatusMeta[project.status].tone}>
                  {projectStatusMeta[project.status].label}
                </Badge>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-300">
                  <div className="h-full rounded-full bg-primary-500" style={{ width: `${progress}%` }} />
                </div>
                <span className="text-[10px] text-foreground-500">{progress}%</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-foreground-500">
                <span className="flex items-center gap-1">
                  <i className="ri-calendar-check-line" aria-hidden="true" />
                  Entrega {formatDate(project.dueDate)} · {relativeDay(project.dueDate)}
                </span>
                <span className="font-medium text-foreground-800">Neto {money(split.net)}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}