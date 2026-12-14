import { useState, type FormEvent } from "react";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import { Field, FormError, SelectInput, TextInput } from "@/components/base/FormField";
import ShareBreakdown from "@/pages/admin/projects/components/ShareBreakdown";
import { formatDate, money, relativeDay, slugId } from "@/lib/nexora/format";
import { projectStatusMeta } from "@/lib/nexora/status";
import type {
  Customer,
  Project,
  ProjectDocument,
  ProjectExpense,
  ProjectTask,
} from "@/lib/nexora/types";

interface ProjectDetailProps {
  project: Project;
  customer?: Customer;
  canEdit: boolean;
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: ProjectTask) => void;
  onUpdateTask: (task: ProjectTask) => void;
  onDeleteTask: (taskId: string) => void;
  onAddExpense: (expense: ProjectExpense) => void;
  onUpdateExpense: (expense: ProjectExpense) => void;
  onDeleteExpense: (expenseId: string) => void;
  onAddDocument: (document: ProjectDocument) => void;
  onDeleteDocument: (documentId: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

const todayIso = new Date().toISOString().slice(0, 10);
const documentTypes = ["Propuesta", "Contrato", "Diseño", "Entrega", "Otro"];

export default function ProjectDetail({
  project,
  customer,
  canEdit,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onAddDocument,
  onDeleteDocument,
  onEdit,
  onDelete,
  onClose,
}: ProjectDetailProps) {
  const [expense, setExpense] = useState({ concept: "", amount: "", date: todayIso });
  const [expenseErrors, setExpenseErrors] = useState<Record<string, string>>({});
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [taskDraft, setTaskDraft] = useState({ title: "", dueDate: todayIso });
  const [taskError, setTaskError] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskEdit, setTaskEdit] = useState({ title: "", dueDate: todayIso });
  const [doc, setDoc] = useState({ name: "", type: documentTypes[0] });
  const [docError, setDocError] = useState("");

  const done = project.tasks.filter((task) => task.done).length;
  const progress = project.tasks.length > 0 ? Math.round((done / project.tasks.length) * 100) : 0;

  const resetExpense = () => {
    setExpense({ concept: "", amount: "", date: todayIso });
    setEditingExpenseId(null);
    setExpenseErrors({});
  };

  const submitExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!expense.concept.trim()) next.concept = "Describe el gasto.";
    const amount = Number(expense.amount);
    if (!expense.amount.trim() || Number.isNaN(amount) || amount <= 0) {
      next.amount = "Monto mayor a cero.";
    }
    if (!expense.date) next.date = "Indica la fecha.";
    setExpenseErrors(next);
    if (Object.keys(next).length > 0) return;

    if (editingExpenseId) {
      onUpdateExpense({
        id: editingExpenseId,
        concept: expense.concept.trim(),
        amount,
        date: expense.date,
      });
    } else {
      onAddExpense({
        id: slugId("ex"),
        concept: expense.concept.trim(),
        amount,
        date: expense.date,
      });
    }
    resetExpense();
  };

  const startEditExpense = (item: ProjectExpense) => {
    setEditingExpenseId(item.id);
    setExpense({ concept: item.concept, amount: String(item.amount), date: item.date });
    setExpenseErrors({});
  };

  const submitTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!taskDraft.title.trim()) {
      setTaskError("Escribe el título de la tarea.");
      return;
    }
    onAddTask({
      id: slugId("tk"),
      title: taskDraft.title.trim(),
      done: false,
      dueDate: taskDraft.dueDate || project.dueDate,
    });
    setTaskDraft({ title: "", dueDate: todayIso });
    setTaskError("");
  };

  const saveTaskEdit = (task: ProjectTask) => {
    if (!taskEdit.title.trim()) return;
    onUpdateTask({ ...task, title: taskEdit.title.trim(), dueDate: taskEdit.dueDate });
    setEditingTaskId(null);
  };

  const submitDocument = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!doc.name.trim()) {
      setDocError("Escribe el nombre del documento.");
      return;
    }
    onAddDocument({
      id: slugId("doc"),
      name: doc.name.trim(),
      type: doc.type,
      addedAt: todayIso,
    });
    setDoc({ name: "", type: documentTypes[0] });
    setDocError("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[12px] text-foreground-500">{customer?.company ?? "Cliente"}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-foreground-500">
            <span className="flex items-center gap-1">
              <i className="ri-play-circle-line" aria-hidden="true" />
              Inicio {formatDate(project.startDate)}
            </span>
            <span className="flex items-center gap-1">
              <i className="ri-flag-line" aria-hidden="true" />
              Entrega {formatDate(project.dueDate)} · {relativeDay(project.dueDate)}
            </span>
            {project.externalDeveloper && (
              <span className="flex items-center gap-1">
                <i className="ri-user-star-line" aria-hidden="true" />
                {project.externalDeveloper}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={projectStatusMeta[project.status].tone}>{projectStatusMeta[project.status].label}</Badge>
          {canEdit && (
            <Button size="sm" variant="outline" icon="ri-pencil-line" onClick={onEdit}>
              Editar
            </Button>
          )}
        </div>
      </div>

      <ShareBreakdown project={project} />

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
            Tareas ({done}/{project.tasks.length})
          </p>
          <span className="text-[11px] text-foreground-500">{progress}%</span>
        </div>
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-background-300">
          <div className="h-full rounded-full bg-primary-500" style={{ width: `${progress}%` }} />
        </div>
        {project.tasks.length === 0 ? (
          <p className="text-xs text-foreground-400">Sin tareas registradas.</p>
        ) : (
          <ul className="space-y-1.5">
            {project.tasks.map((task) => (
              <li key={task.id} className="group flex items-start gap-2 rounded-md px-2 py-1.5 hover:bg-background-100">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={task.done ? "Marcar pendiente" : "Marcar completada"}
                  className="mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded border border-background-400 bg-background-50"
                >
                  {task.done && <i className="ri-check-line text-[11px] text-primary-700" aria-hidden="true" />}
                </button>

                {editingTaskId === task.id ? (
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <TextInput
                        aria-label="Título de la tarea"
                        value={taskEdit.title}
                        onChange={(event) => setTaskEdit((prev) => ({ ...prev, title: event.target.value }))}
                      />
                      <TextInput
                        aria-label="Fecha de vencimiento"
                        type="date"
                        value={taskEdit.dueDate}
                        onChange={(event) => setTaskEdit((prev) => ({ ...prev, dueDate: event.target.value }))}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setEditingTaskId(null)}>
                        Cancelar
                      </Button>
                      <Button size="sm" icon="ri-check-line" onClick={() => saveTaskEdit(task)}>
                        Guardar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[12px] ${
                          task.done ? "text-foreground-400 line-through" : "text-foreground-800"
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="block text-[10px] text-foreground-400">
                        Vence {formatDate(task.dueDate)}
                      </span>
                    </span>
                    {canEdit && (
                      <span className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Editar ${task.title}`}
                          title="Editar tarea"
                          onClick={() => {
                            setEditingTaskId(task.id);
                            setTaskEdit({ title: task.title, dueDate: task.dueDate });
                          }}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                        >
                          <i className="ri-pencil-line text-[13px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar ${task.title}`}
                          title="Eliminar tarea"
                          onClick={() => onDeleteTask(task.id)}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                        >
                          <i className="ri-delete-bin-line text-[13px]" aria-hidden="true" />
                        </button>
                      </span>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {canEdit && (
          <form onSubmit={submitTask} className="mt-3 rounded-md bg-background-100 p-3" noValidate>
            <p className="mb-2 text-[11px] font-medium text-foreground-600">Agregar tarea</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr]">
              <TextInput
                aria-label="Nueva tarea"
                value={taskDraft.title}
                hasError={Boolean(taskError)}
                placeholder="Ej. Revisar maquetación con el cliente"
                onChange={(event) => {
                  setTaskDraft((prev) => ({ ...prev, title: event.target.value }));
                  setTaskError("");
                }}
              />
              <TextInput
                aria-label="Fecha de vencimiento de la tarea"
                type="date"
                value={taskDraft.dueDate}
                onChange={(event) => setTaskDraft((prev) => ({ ...prev, dueDate: event.target.value }))}
              />
            </div>
            {taskError && <div className="mt-2"><FormError message={taskError} /></div>}
            <div className="mt-2 flex justify-end">
              <Button type="submit" size="sm" icon="ri-add-line">
                Agregar tarea
              </Button>
            </div>
          </form>
        )}
      </div>

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
          Gastos directos
        </p>
        {project.expenses.length === 0 ? (
          <p className="text-xs text-foreground-400">Aún no hay gastos registrados.</p>
        ) : (
          <ul className="divide-y divide-background-200 rounded-md border border-background-200">
            {project.expenses.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[12px] text-foreground-800">{item.concept}</p>
                  <p className="text-[10px] text-foreground-400">{formatDate(item.date)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[12px] font-medium text-primary-700">− {money(item.amount)}</span>
                  {canEdit && (
                    <>
                      <button
                        type="button"
                        aria-label={`Editar ${item.concept}`}
                        title="Editar gasto"
                        onClick={() => startEditExpense(item)}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                      >
                        <i className="ri-pencil-line text-[13px]" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Eliminar ${item.concept}`}
                        title="Eliminar gasto"
                        onClick={() => onDeleteExpense(item.id)}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                      >
                        <i className="ri-delete-bin-line text-[13px]" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {canEdit && (
          <form onSubmit={submitExpense} className="mt-3 rounded-md bg-background-100 p-3" noValidate>
            <p className="mb-2 text-[11px] font-medium text-foreground-600">
              {editingExpenseId ? "Editar gasto directo" : "Agregar gasto directo"}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Field label="Concepto" htmlFor="ex-concept" error={expenseErrors.concept}>
                <TextInput
                  id="ex-concept"
                  name="expense_concept"
                  value={expense.concept}
                  hasError={Boolean(expenseErrors.concept)}
                  placeholder="Licencia, viáticos…"
                  onChange={(event) => {
                    setExpense((prev) => ({ ...prev, concept: event.target.value }));
                    setExpenseErrors((prev) => ({ ...prev, concept: "" }));
                  }}
                />
              </Field>
              <Field label="Monto (USD)" htmlFor="ex-amount" error={expenseErrors.amount}>
                <TextInput
                  id="ex-amount"
                  name="expense_amount"
                  type="number"
                  min="1"
                  step="0.01"
                  value={expense.amount}
                  hasError={Boolean(expenseErrors.amount)}
                  placeholder="250"
                  onChange={(event) => {
                    setExpense((prev) => ({ ...prev, amount: event.target.value }));
                    setExpenseErrors((prev) => ({ ...prev, amount: "" }));
                  }}
                />
              </Field>
              <Field label="Fecha" htmlFor="ex-date" error={expenseErrors.date}>
                <TextInput
                  id="ex-date"
                  name="expense_date"
                  type="date"
                  value={expense.date}
                  hasError={Boolean(expenseErrors.date)}
                  onChange={(event) => {
                    setExpense((prev) => ({ ...prev, date: event.target.value }));
                    setExpenseErrors((prev) => ({ ...prev, date: "" }));
                  }}
                />
              </Field>
            </div>
            {(expenseErrors.concept || expenseErrors.amount || expenseErrors.date) && (
              <div className="mt-2">
                <FormError message="Completa concepto, monto y fecha del gasto." />
              </div>
            )}
            <div className="mt-2 flex justify-end gap-2">
              {editingExpenseId && (
                <Button size="sm" variant="ghost" onClick={resetExpense}>
                  Cancelar
                </Button>
              )}
              <Button type="submit" size="sm" icon="ri-check-line">
                {editingExpenseId ? "Guardar cambios" : "Agregar gasto"}
              </Button>
            </div>
          </form>
        )}
      </div>

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground-500">
          Documentos
        </p>
        {project.documents.length === 0 ? (
          <p className="text-xs text-foreground-400">Sin documentos asociados.</p>
        ) : (
          <ul className="space-y-1.5">
            {project.documents.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2.5 rounded-md border border-background-200 px-3 py-2"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-secondary-100 text-secondary-800">
                  <i className="ri-file-text-line" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] text-foreground-800">{item.name}</span>
                  <span className="block text-[10px] text-foreground-400">
                    {item.type} · {formatDate(item.addedAt)}
                  </span>
                </span>
                {item.fileUrl && (
                  <a
                    href={item.fileUrl}
                    download={item.name}
                    aria-label={`Descargar ${item.name}`}
                    title="Descargar PDF"
                    className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded px-1.5 text-[11px] font-medium text-primary-700 hover:bg-primary-50 hover:text-primary-800"
                  >
                    <i className="ri-download-2-line text-[13px]" aria-hidden="true" />
                    PDF
                  </a>
                )}
                {canEdit && (
                  <button
                    type="button"
                    aria-label={`Eliminar ${item.name}`}
                    title="Eliminar documento"
                    onClick={() => onDeleteDocument(item.id)}
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                  >
                    <i className="ri-delete-bin-line text-[13px]" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {canEdit && (
          <form onSubmit={submitDocument} className="mt-3 rounded-md bg-background-100 p-3" noValidate>
            <p className="mb-2 text-[11px] font-medium text-foreground-600">Registrar documento</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr]">
              <TextInput
                aria-label="Nombre del documento"
                value={doc.name}
                hasError={Boolean(docError)}
                placeholder="Ej. Contrato firmado"
                onChange={(event) => {
                  setDoc((prev) => ({ ...prev, name: event.target.value }));
                  setDocError("");
                }}
              />
              <SelectInput
                aria-label="Tipo de documento"
                value={doc.type}
                onChange={(event) => setDoc((prev) => ({ ...prev, type: event.target.value }))}
              >
                {documentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </SelectInput>
            </div>
            {docError && <div className="mt-2"><FormError message={docError} /></div>}
            <div className="mt-2 flex justify-end">
              <Button type="submit" size="sm" icon="ri-add-line">
                Registrar documento
              </Button>
            </div>
          </form>
        )}
        <p className="mt-2 text-[10px] text-foreground-400">
          Las cotizaciones aprobadas guardan aquí su PDF automáticamente y se pueden descargar en cualquier
          momento.
        </p>
      </div>

      {project.notes && (
        <div className="rounded-md bg-background-100 px-3 py-2.5">
          <p className="text-[10px] uppercase tracking-[0.1em] text-foreground-400">Notas</p>
          <p className="mt-1 text-[12px] leading-relaxed text-foreground-700">{project.notes}</p>
        </div>
      )}

      <div className="flex flex-col gap-2 border-t border-background-200 pt-4 sm:flex-row sm:justify-end">
        {canEdit && (
          <Button variant="ghost" icon="ri-delete-bin-line" onClick={onDelete}>
            Eliminar proyecto
          </Button>
        )}
        <Button variant="outline" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
}