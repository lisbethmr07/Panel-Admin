import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card, { CardHeader } from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import ProjectForm from "@/pages/admin/projects/components/ProjectForm";
import { useNexora } from "@/lib/nexora/store";
import { projectStatusMeta } from "@/lib/nexora/status";
import { computeProjectSplit } from "@/lib/nexora/calc";
import { formatDate, money, relativeDay } from "@/lib/nexora/format";
import type { Customer, Project } from "@/lib/nexora/types";

interface CustomerProjectsCardProps {
  customer: Customer;
  canEdit: boolean;
}

export default function CustomerProjectsCard({ customer, canEdit }: CustomerProjectsCardProps) {
  const { data, addProject, updateProject, deleteProject } = useNexora();
  const [formState, setFormState] = useState<{ open: boolean; item?: Project }>({ open: false });
  const [toDelete, setToDelete] = useState<Project | null>(null);

  const projects = useMemo(
    () => data.projects.filter((item) => item.customerId === customer.id),
    [data.projects, customer.id],
  );

  const orderedCustomers = useMemo(
    () => [customer, ...data.customers.filter((item) => item.id !== customer.id)],
    [data.customers, customer],
  );

  return (
    <Card>
      <CardHeader
        title="Proyectos"
        subtitle="Entregas, gastos y montos netos del cliente"
        action={
          canEdit ? (
            <Button
              size="sm"
              variant="outline"
              icon="ri-add-line"
              onClick={() => setFormState({ open: true })}
            >
              Nuevo
            </Button>
          ) : undefined
        }
      />

      {projects.length === 0 ? (
        <p className="text-xs text-foreground-400">Sin proyectos registrados para este cliente.</p>
      ) : (
        <ul className="space-y-2.5">
          {projects.map((project) => {
            const split = computeProjectSplit(project);
            const done = project.tasks.filter((task) => task.done).length;
            return (
              <li key={project.id} className="rounded-md border border-background-200 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-foreground-900">{project.name}</p>
                    <p className="text-[11px] text-foreground-500">
                      Entrega {formatDate(project.dueDate)} · {relativeDay(project.dueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge tone={projectStatusMeta[project.status].tone}>
                      {projectStatusMeta[project.status].label}
                    </Badge>
                    {canEdit && (
                      <>
                        <button
                          type="button"
                          aria-label={`Editar ${project.name}`}
                          title="Editar proyecto"
                          onClick={() => setFormState({ open: true, item: project })}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                        >
                          <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar ${project.name}`}
                          title="Eliminar proyecto"
                          onClick={() => setToDelete(project)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                        >
                          <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-foreground-600">
                  <span>Contrato {money(project.contractAmount)}</span>
                  <span>Gastos {money(split.totalExpenses)}</span>
                  <span className="font-medium text-foreground-900">Neto {money(split.net)}</span>
                  <span className="text-foreground-400">
                    {done}/{project.tasks.length} tareas
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Link
        to="/proyectos"
        className="mt-3 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-primary-700 hover:text-primary-800"
      >
        Gestionar tareas, gastos y documentos
        <i className="ri-arrow-right-line" aria-hidden="true" />
      </Link>

      <Modal
        open={formState.open}
        onClose={() => setFormState({ open: false })}
        title={formState.item ? "Editar proyecto" : "Nuevo proyecto"}
        subtitle={`Proyecto asociado a ${customer.company}.`}
        width="lg"
      >
        <ProjectForm
          customers={orderedCustomers}
          initial={formState.item}
          onCancel={() => setFormState({ open: false })}
          onSubmit={(project) => {
            if (formState.item) {
              updateProject(project);
            } else {
              addProject(project);
            }
            setFormState({ open: false });
          }}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar proyecto"
        message={`Se eliminará "${toDelete?.name ?? ""}" junto con sus tareas, gastos y documentos registrados.`}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) deleteProject(toDelete.id);
          setToDelete(null);
        }}
      />
    </Card>
  );
}