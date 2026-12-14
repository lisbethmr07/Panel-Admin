import type { ReactNode } from "react";
import { useNexora } from "@/lib/nexora/store";

export default function DataGate({ children }: { children: ReactNode }) {
  const { loading, error, reload } = useNexora();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-foreground-500">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-background-300 bg-background-50">
          <i className="ri-loader-4-line animate-spin text-lg text-primary-700" aria-hidden="true" />
        </span>
        <p className="text-sm">Cargando la información del panel…</p>
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className="mb-4 flex flex-col gap-2 rounded-lg border border-primary-300 bg-primary-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-primary-900">
            <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </p>
          <button
            type="button"
            onClick={() => void reload()}
            className="cursor-pointer whitespace-nowrap rounded-md border border-primary-300 bg-background-50 px-2.5 py-1.5 text-[11px] font-medium text-primary-900 hover:bg-primary-100"
          >
            Reintentar
          </button>
        </div>
      )}
      {children}
    </>
  );
}