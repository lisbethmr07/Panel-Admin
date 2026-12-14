import { useMemo, useState } from "react";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import PageHeader from "@/components/base/PageHeader";
import SearchInput from "@/components/base/SearchInput";
import SectionTabs from "@/components/base/SectionTabs";
import { SelectInput } from "@/components/base/FormField";
import StatCard, { EmptyState } from "@/components/base/StatCard";
import FixedExpensesPanel from "@/pages/admin/fixed-expenses/components/FixedExpensesPanel";
import ProjectForm from "@/pages/admin/projects/components/ProjectForm";
import ProjectDetail from "@/pages/admin/projects/components/ProjectDetail";
import ShareBreakdown from "@/pages/admin/projects/components/ShareBreakdown";
import { useNexora } from "@/lib/nexora/store";
import { canManage, loadSession } from "@/lib/nexora/session";
import { computeFixedMonthly, computeProjectSplit } from "@/lib/nexora/calc";
import { formatDate, money, relativeDay } from "@/lib/nexora/format";
import { PROJECT_STATUSES, projectModelLabel, projectStatusMeta } from "@/lib/nexora/status";
import type { Project, ProjectModel, ProjectStatus } from "@/lib/nexora/types";

type ProjectsTab = "proyectos" | "gastos";

export default function ProjectsPage() {
  const {
    data,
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
  } = useNexora();
  const [tab, setTab] = useState<ProjectsTab>("proyectos");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"todos" | ProjectStatus>("todos");
  const [model, setModel] = useState<"todos" | ProjectModel>("todos");
  const [openForm, setOpenForm] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const session = loadSession();
  const canEdit = canManage(session, "proyectos");

  const totals = useMemo(() => {
    const active = data.projects.filter(
      (project) => project.status === "en_curso" || project.status === "en_revision",
    );
    const netActive = active.reduce((sum, project) => sum + computeProjectSplit(project).net, 0);
    const expenses = data.projects.reduce(
      (sum, project) => sum + computeProjectSplit(project).totalExpenses,
      0,
    );
    const externalPending = data.projects
      .filter((project) => project.model === "externo" && project.status !== "completado")
      .reduce((sum, project) => sum + computeProjectSplit(project).externalShare, 0);
    return { activeCount: active.length, netActive, expenses, externalPending };
  }, [data.projects]);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return data.projects
      .filter((project) => (status === "todos" ? true : project.status === status))
      .filter((project) => (model === "todos" ? true : project.model === model))
      .filter((project) => {
        if (!term) return true;
        const customer = data.customers.find((item) => item.id === project.customerId);
        return `${project.name} ${customer?.company ?? ""} ${project.externalDeveloper ?? ""}`
          .toLowerCase()
          .includes(term);
      });
  }, [data.projects, data.customers, query, status, model]);

  const fixedMonthly = useMemo(() => computeFixedMonthly(data.fixedExpenses), [data.fixedExpenses]);
  const detail = data.projects.find((project) => project.id === detailId);

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow="Operación"
        title="Gastos"
        description="Estado, fechas, tareas y reparto por proyecto, más el costo fijo de las herramientas con las que opera Nexora."
        actions={
          tab === "proyectos" ? (
            <Button icon="ri-add-line" onClick={() => setOpenForm(true)}>
              Nuevo proyecto
            </Button>
          ) : undefined
        }
      />

      <SectionTabs
        label="Vistas de proyectos y gastos"
        tabs={[
          { key: "proyectos", label: "Proyectos", icon: "ri-stack-line", count: data.projects.length },
          { key: "gastos", label: "Gastos fijos", icon: "ri-tools-line", count: data.fixedExpenses.length },
        ]}
        active={tab}
        onChange={(key) => setTab(key as ProjectsTab)}
      />

      {tab === "gastos" ? (
        <FixedExpensesPanel canEdit={canEdit} />
      ) : (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Proyectos activos"
              value={String(totals.activeCount)}
              hint="En curso o en revisión"
              icon="ri-stack-line"
              tone="primary"
            />
            <StatCard
              label="Neto en curso"
              value={money(totals.netActive)}
              hint="Después de gastos directos"
              icon="ri-money-dollar-circle-line"
              tone="accent"
            />
            <StatCard
              label="Gastos directos"
              value={money(totals.expenses)}
              hint="Acumulado en todos los proyectos"
              icon="ri-receipt-line"
            />
            <StatCard
              label="Pendiente a externos"
              value={money(totals.externalPending)}
              hint="25% del neto, al entregar"
              icon="ri-user-star-line"
              tone="secondary"
            />
            <StatCard
              label="Costo fijo mensual"
              value={money(fixedMonthly, true)}
              hint="Herramientas activas del negocio"
              icon="ri-tools-line"
              tone="secondary"
            />
          </div>

          <Card padded={false}>
            <div className="flex flex-col gap-3 border-b border-background-200 p-4 lg:flex-row lg:items-center lg:justify-between">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder="Buscar proyecto o cliente…"
                label="Buscar proyectos"
              />
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="proj-status" className="text-[11px] text-foreground-500">
                    Estado
                  </label>
                  <SelectInput
                    id="proj-status"
                    name="status_filter"
                    value={status}
                    className="w-40"
                    onChange={(event) => setStatus(event.target.value as "todos" | ProjectStatus)}
                  >
                    <option value="todos">Todos</option>
                    {PROJECT_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {projectStatusMeta[item].label}
                      </option>
                    ))}
                  </SelectInput>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="proj-model" className="text-[11px] text-foreground-500">
                    Reparto
                  </label>
                  <SelectInput
                    id="proj-model"
                    name="model_filter"
                    value={model}
                    className="w-44"
                    onChange={(event) => setModel(event.target.value as "todos" | ProjectModel)}
                  >
                    <option value="todos">Todos</option>
                    <option value="jose_lisbeth">Jose Omar / Lisbeth</option>
                    <option value="externo">Desarrollador externo</option>
                  </SelectInput>
                </div>
              </div>
            </div>

            {rows.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon="ri-stack-line"
                  title="Sin proyectos que coincidan"
                  description="Ajusta los filtros o crea un proyecto nuevo."
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 p-4 xl:grid-cols-2">
                {rows.map((project) => {
                  const customer = data.customers.find((item) => item.id === project.customerId);
                  const done = project.tasks.filter((task) => task.done).length;
                  const progress =
                    project.tasks.length > 0 ? Math.round((done / project.tasks.length) * 100) : 0;
                  return (
                    <article
                      key={project.id}
                      className="rounded-lg border border-background-200 bg-background-50 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-foreground-950">{project.name}</h3>
                          <p className="truncate text-[11px] text-foreground-500">
                            {customer?.company ?? "Cliente"}
                          </p>
                        </div>
                        <Badge tone={projectStatusMeta[project.status].tone}>
                          {projectStatusMeta[project.status].label}
                        </Badge>
                      </div>

                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-foreground-500">
                        <span className="flex items-center gap-1">
                          <i className="ri-flag-line" aria-hidden="true" />
                          {formatDate(project.dueDate)} · {relativeDay(project.dueDate)}
                        </span>
                        <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] text-foreground-600">
                          {projectModelLabel[project.model]}
                        </span>
                      </p>

                      <div className="mt-3">
                        <ShareBreakdown project={project} />
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-300">
                          <div className="h-full rounded-full bg-primary-500" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="text-[10px] text-foreground-500">
                          {done}/{project.tasks.length} tareas
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-end gap-1">
                        {canEdit && (
                          <>
                            <button
                              type="button"
                              aria-label={`Editar ${project.name}`}
                              title="Editar proyecto"
                              onClick={() => setEditing(project)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                            >
                              <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Eliminar ${project.name}`}
                              title="Eliminar proyecto"
                              onClick={() => setDeletingId(project.id)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                            >
                              <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                            </button>
                          </>
                        )}
                        <Button size="sm" variant="outline" onClick={() => setDetailId(project.id)}>
                          Ver proyecto
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      )}

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title="Nuevo proyecto"
        subtitle="Registro de demostración guardado en este navegador."
        width="lg"
      >
        <ProjectForm
          customers={data.customers}
          onCancel={() => setOpenForm(false)}
          onSubmit={(project: Project) => {
            addProject(project);
            setOpenForm(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar proyecto"
        subtitle="Cambia cliente, fechas, monto, estado o modelo de reparto."
        width="lg"
      >
        {editing && (
          <ProjectForm
            customers={data.customers}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(project: Project) => {
              updateProject(project);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Eliminar proyecto"
        message="Se eliminará el proyecto junto con sus tareas, gastos y documentos registrados."
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteProject(deletingId);
          if (deletingId && detailId === deletingId) setDetailId(null);
          setDeletingId(null);
        }}
      />

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetailId(null)}
        title={detail?.name ?? "Proyecto"}
        subtitle="Tareas, gastos y reparto del monto neto"
        width="lg"
      >
        {detail && (
          <ProjectDetail
            project={detail}
            customer={data.customers.find((item) => item.id === detail.customerId)}
            canEdit={canEdit}
            onToggleTask={(taskId) => toggleTask(detail.id, taskId)}
            onAddTask={(task) => addTask(detail.id, task)}
            onUpdateTask={(task) => updateTask(detail.id, task)}
            onDeleteTask={(taskId) => deleteTask(detail.id, taskId)}
            onAddExpense={(expense) => addExpense(detail.id, expense)}
            onUpdateExpense={(expense) => updateExpense(detail.id, expense)}
            onDeleteExpense={(expenseId) => deleteExpense(detail.id, expenseId)}
            onAddDocument={(document) => addDocument(detail.id, document)}
            onDeleteDocument={(documentId) => deleteDocument(detail.id, documentId)}
            onEdit={() => {
              setEditing(detail);
              setDetailId(null);
            }}
            onDelete={() => setDeletingId(detail.id)}
            onClose={() => setDetailId(null)}
          />
        )}
      </Modal>
    </div>
  );
}