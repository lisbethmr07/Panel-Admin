import { PERMISSION_SECTIONS } from "@/lib/nexora/session";

interface PermissionPickerProps {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}

export default function PermissionPicker({ value, onChange, disabled = false }: PermissionPickerProps) {
  const toggle = (segment: string) => {
    if (disabled) return;
    const next = value.includes(segment) ? value.filter((item) => item !== segment) : [...value, segment];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {PERMISSION_SECTIONS.map((section) => {
          const active = value.includes(section.segment);
          return (
            <button
              key={section.segment}
              type="button"
              onClick={() => toggle(section.segment)}
              aria-pressed={active}
              disabled={disabled}
              className={`flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-left transition-colors ${
                active
                  ? "border-primary-300 bg-primary-50"
                  : "border-background-300 bg-background-50 hover:border-background-400"
              } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                  active
                    ? "border-primary-600 bg-primary-600 text-background-50"
                    : "border-background-300 bg-background-50 text-transparent"
                }`}
              >
                <i className="ri-check-line text-[11px] leading-none" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-foreground-900">
                  <i className={`${section.icon} text-[13px] text-foreground-500`} aria-hidden="true" />
                  {section.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-foreground-500">
                  {section.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {value.length === 0 && !disabled && (
        <p className="text-[11px] text-foreground-400">
          Sin selección: el usuario verá solo el inicio. Si quieres que entre a alguna sección, márcala aquí.
        </p>
      )}
      {disabled && (
        <p className="flex items-start gap-1.5 text-[11px] leading-snug text-primary-800">
          <i className="ri-shield-keyhole-line mt-0.5" aria-hidden="true" />
          Las cuentas de Control total tienen acceso a todas las secciones y a la gestión de usuarios.
        </p>
      )}
    </div>
  );
}