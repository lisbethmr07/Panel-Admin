import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import type { DashboardSettings, StatCardSettings } from "./useDashboardSettings";

interface DashboardEditorProps {
  settings: DashboardSettings;
  onTitleChange: (title: string) => void;
  onDescriptionChange: (description: string) => void;
  onToggleEditMode: () => void;
  onToggleStatCard: (id: string) => void;
  onChangeStatCardColor: (id: string, color: StatCardSettings['color']) => void;
  onReset: () => void;
}

const colorOptions: Array<{ value: StatCardSettings['color']; label: string }> = [
  { value: 'primary', label: 'Primario' },
  { value: 'secondary', label: 'Secundario' },
  { value: 'accent', label: 'Acentuado' },
  { value: 'default', label: 'Default' },
];

export default function DashboardEditor({
  settings,
  onTitleChange,
  onDescriptionChange,
  onToggleEditMode,
  onToggleStatCard,
  onChangeStatCardColor,
  onReset,
}: DashboardEditorProps) {
  if (!settings.editMode) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <Card className="bg-background-50 border-2 border-primary-500 shadow-2xl">
        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-foreground-900">Editar Dashboard</h3>
            <button
              onClick={onToggleEditMode}
              className="text-foreground-500 hover:text-foreground-900"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Título y Descripción */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-foreground-700 mb-1">
                Título del Dashboard
              </label>
              <input
                type="text"
                value={settings.title}
                onChange={(e) => onTitleChange(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-background-300 rounded bg-background-50 text-foreground-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground-700 mb-1">
                Descripción
              </label>
              <input
                type="text"
                value={settings.description}
                onChange={(e) => onDescriptionChange(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-background-300 rounded bg-background-50 text-foreground-900"
              />
            </div>
          </div>

          {/* Widgets */}
          <div>
            <label className="block text-xs font-bold text-foreground-700 mb-2">
              Mostrar/Ocultar Widgets
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {settings.statCards.map((card) => (
                <label
                  key={card.id}
                  className="flex items-center gap-2 p-2 rounded border border-background-200 hover:bg-background-100 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={card.visible}
                    onChange={() => onToggleStatCard(card.id)}
                    className="w-4 h-4"
                  />
                  <span className="text-xs text-foreground-700 capitalize">{card.id.replace('-', ' ')}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Colores */}
          <div>
            <label className="block text-xs font-bold text-foreground-700 mb-2">
              Colores de Widgets
            </label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {settings.statCards.map((card) => (
                <div key={card.id} className="flex items-center gap-2">
                  <span className="text-xs text-foreground-600 w-24 truncate capitalize">
                    {card.id.replace('-', ' ')}
                  </span>
                  <select
                    value={card.color}
                    onChange={(e) => onChangeStatCardColor(card.id, e.target.value as StatCardSettings['color'])}
                    className="text-xs px-2 py-1 border border-background-300 rounded bg-background-50 text-foreground-900"
                  >
                    {colorOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-2 pt-2 border-t">
            <button
              onClick={onReset}
              className="flex-1 px-3 py-1.5 text-xs font-medium text-foreground-600 border border-background-300 rounded hover:bg-background-100 transition"
            >
              Resetear
            </button>
            <button
              onClick={onToggleEditMode}
              className="flex-1 px-3 py-1.5 text-xs font-medium text-background-50 bg-primary-600 rounded hover:bg-primary-700 transition"
            >
              Guardar
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
