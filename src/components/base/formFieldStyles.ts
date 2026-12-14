export const baseInput =
  "w-full rounded-md border bg-background-50 px-3 py-2 text-sm text-foreground-900 placeholder:text-foreground-400 transition-colors focus:outline-none focus:ring-2";

export function fieldClass(hasError?: boolean): string {
  return `${baseInput} ${
    hasError
      ? "border-primary-500 focus:border-primary-500 focus:ring-primary-200"
      : "border-background-300 focus:border-primary-400 focus:ring-primary-100"
  }`;
}
