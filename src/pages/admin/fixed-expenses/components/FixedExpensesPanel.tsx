import { useMemo, useState } from "react";
import Badge from "@/components/base/Badge";
import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import ConfirmDialog from "@/components/base/ConfirmDialog";
import Modal from "@/components/base/Modal";
import SearchInput from "@/components/base/SearchInput";
import { SelectInput } from "@/components/base/FormField";
import StatCard, { EmptyState } from "@/components/base/StatCard";
import FixedExpenseForm from "@/pages/admin/fixed-expenses/components/FixedExpenseForm";
import { useNexora } from "@/lib/nexora/store";
import {
  activeFixedExpenseCount,
  computeFixedAnnual,
  computeFixedMonthly,
  monthlyFixedExpense,
  nextFixedExpense,
} from "@/lib/nexora/calc";
import { formatDate, money, relativeDay } from "@/lib/nexora/format";
import {
  FIXED_EXPENSE_CATEGORIES,
  FIXED_EXPENSE_STATUSES,
  fixedExpenseCategoryIcon,
  fixedExpenseCategoryLabel,
  fixedExpenseStatusMeta,
} from "@/lib/nexora/status";
import type { FixedExpense, FixedExpenseCategory, FixedExpenseStatus } from "@/lib/nexora/types";

interface FixedExpensesPanelProps {
  canEdit: boolean;
}

export default function FixedExpensesPanel({ canEdit }: FixedExpensesPanelProps) {
  const { data, addFixedExpense, updateFixedExpense, deleteFixedExpense, payFixedExpense } = useNexora();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"todas" | FixedExpenseCategory>("todas");
  const [status, setStatus] = useState<"todos" | FixedExpenseStatus>("todos");
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<FixedExpense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const expenses = data.fixedExpenses;

  const totals = useMemo(
    () => ({
      monthly: computeFixedMonthly(expenses),
      annual: computeFixedAnnual(expenses),
      active: activeFixedExpenseCount(expenses),
      next: nextFixedExpense(expenses),
      total: expenses.length,
    }),
    [expenses],
  );

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return expenses
      .filter((expense) => (category === "todas" ? true : expense.category === category))
      .filter((expense) => (status === "todos" ? true : expense.status === status))
      .filter((expense) => {
        if (!term) return true;
        const project = data.projects.find((item) => item.id === expense.projectId);
        return `${expense.name} ${expense.paymentMethod} ${project?.name ?? ""}`
          .toLowerCase()
          .includes(term);
      })
      .slice()
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === "activa" ? -1 : 1;
        return a.renewalDate < b.renewalDate ? -1 : 1;
      });
  }, [expenses, data.projects, query, category, status]);

  const projectName = (projectId?: string) =>
    projectId ? data.projects.find((item) => item.id === projectId)?.name ?? "—" : "General";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Costo fijo mensual"
          value={money(totals.monthly, true)}
          hint="Herramientas activas normalizadas a mes"
          icon="ri-repeat-2-line"
          tone="primary"
        />
        <StatCard
          label="Costo fijo anual"
          value={money(totals.annual)}
          hint="Proyección a 12 meses"
          icon="ri-calendar-line"
          tone="accent"
        />
        <StatCard
          label="Herramientas activas"
          value={String(totals.active)}
          hint={`${totals.total} registradas en total`}
          icon="ri-tools-line"
          tone="secondary"
        />
        <StatCard
          label="Próximo cobro"
          value={totals.next ? formatDate(totals.next.renewalDate) : "—"}
          hint={totals.next ? `${totals.next.name} · ${relativeDay(totals.next.renewalDate)}` : "Sin cobros activos"}
          icon="ri-alarm-warning-line"
        />
      </div>

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-background-200 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Buscar herramienta o proyecto…"
              label="Buscar gastos fijos"
            />
            <div className="flex items-center gap-2">
              <label htmlFor="fx-cat" className="text-[11px] text-foreground-500">
                Categoría
              </label>
              <SelectInput
                id="fx-cat"
                name="category_filter"
                value={category}
                className="w-44"
                onChange={(event) => setCategory(event.target.value as "todas" | FixedExpenseCategory)}
              >
                <option value="todas">Todas</option>
                {FIXED_EXPENSE_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {fixedExpenseCategoryLabel[item]}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="fx-stat" className="text-[11px] text-foreground-500">
                Estado
              </label>
              <SelectInput
                id="fx-stat"
                name="status_filter"
                value={status}
                className="w-36"
                onChange={(event) => setStatus(event.target.value as "todos" | FixedExpenseStatus)}
              >
                <option value="todos">Todos</option>
                {FIXED_EXPENSE_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {fixedExpenseStatusMeta[item].label}
                  </option>
                ))}
              </SelectInput>
            </div>
          </div>
          {canEdit && (
            <Button icon="ri-add-line" onClick={() => setOpenForm(true)}>
              Agregar herramienta
            </Button>
          )}
        </div>

        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon="ri-tools-line"
              title="Sin gastos fijos que coincidan"
              description="Registra las herramientas que Nexora paga cada mes o ajusta los filtros."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-background-200 text-[11px] uppercase tracking-[0.1em] text-foreground-400">
                    <th className="px-4 py-2.5 font-medium">Herramienta</th>
                    <th className="px-4 py-2.5 font-medium">Costo</th>
                    <th className="px-4 py-2.5 font-medium">Equivalente mensual</th>
                    <th className="px-4 py-2.5 font-medium">Próximo cobro</th>
                    <th className="px-4 py-2.5 font-medium">Proyecto</th>
                    <th className="px-4 py-2.5 font-medium">Estado</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-200">
                  {rows.map((expense) => (
                    <tr key={expense.id} className="hover:bg-background-100">
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-background-200 text-foreground-600">
                            <i className={`${fixedExpenseCategoryIcon[expense.category]} text-[14px]`} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground-900">{expense.name}</p>
                            <p className="text-[11px] text-foreground-500">
                              {fixedExpenseCategoryLabel[expense.category]}
                              {expense.paymentMethod ? ` · ${expense.paymentMethod}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[13px] font-medium text-foreground-900">
                        {money(expense.amount, true)}
                        <span className="ml-1 text-[10px] font-normal text-foreground-400">
                          /{expense.billingCycle === "anual" ? "año" : "mes"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[12px] text-foreground-700">
                        {money(monthlyFixedExpense(expense), true)}
                        <span className="ml-1 text-[10px] text-foreground-400">/mes</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[12px] text-foreground-700">{formatDate(expense.renewalDate)}</p>
                        <p className="text-[10px] text-foreground-400">{relativeDay(expense.renewalDate)}</p>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-foreground-600">{projectName(expense.projectId)}</td>
                      <td className="px-4 py-3">
                        <Badge tone={fixedExpenseStatusMeta[expense.status].tone}>
                          {fixedExpenseStatusMeta[expense.status].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canEdit && expense.status === "activa" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => payFixedExpense(expense.id)}
                              title="Registrar el pago de este ciclo"
                            >
                              Marcar pagado
                            </Button>
                          )}
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                aria-label={`Editar ${expense.name}`}
                                title="Editar herramienta"
                                onClick={() => setEditing(expense)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-background-200 hover:text-foreground-900"
                              >
                                <i className="ri-pencil-line text-[14px]" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Eliminar ${expense.name}`}
                                title="Eliminar herramienta"
                                onClick={() => setDeletingId(expense.id)}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-foreground-500 hover:bg-primary-100 hover:text-primary-800"
                              >
                                <i className="ri-delete-bin-line text-[14px]" aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-background-200 lg:hidden">
              {rows.map((expense) => (
                <li key={expense.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-background-200 text-foreground-600">
                        <i className={`${fixedExpenseCategoryIcon[expense.category]} text-[14px]`} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground-900">{expense.name}</p>
                        <p className="truncate text-[11px] text-foreground-500">
                          {fixedExpenseCategoryLabel[expense.category]} · {projectName(expense.projectId)}
                        </p>
                      </div>
                    </div>
                    <Badge tone={fixedExpenseStatusMeta[expense.status].tone}>
                      {fixedExpenseStatusMeta[expense.status].label}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-foreground-500">
                    <span>
                      {formatDate(expense.renewalDate)} · {relativeDay(expense.renewalDate)}
                    </span>
                    <span className="text-[13px] font-semibold text-foreground-900">
                      {money(expense.amount, true)}
                    </span>
                  </div>
                  {canEdit && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {expense.status === "activa" && (
                        <button
                          type="button"
                          onClick={() => payFixedExpense(expense.id)}
                          className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                        >
                          Marcar pagado
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditing(expense)}
                        className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-foreground-700"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(expense.id)}
                        className="flex-1 cursor-pointer whitespace-nowrap rounded-md border border-background-300 py-1.5 text-[12px] font-medium text-primary-700"
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title="Nueva herramienta con costo fijo"
        subtitle="Registra el servicio que Nexora paga cada ciclo."
        width="lg"
      >
        <FixedExpenseForm
          projects={data.projects}
          onCancel={() => setOpenForm(false)}
          onSubmit={(expense: FixedExpense) => {
            addFixedExpense(expense);
            setOpenForm(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar herramienta"
        subtitle="Cambia costo, ciclo, estado o proyecto relacionado."
        width="lg"
      >
        {editing && (
          <FixedExpenseForm
            projects={data.projects}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={(expense: FixedExpense) => {
              updateFixedExpense(expense);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Eliminar herramienta"
        message="Se eliminará este gasto fijo y dejará de contar en el costo mensual del negocio."
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteFixedExpense(deletingId);
          setDeletingId(null);
        }}
      />
    </div>
  );
}