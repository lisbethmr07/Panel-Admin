import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { fieldClass } from "./formFieldStyles";

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, error, hint, required, children, className = "" }: FieldProps) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-foreground-700">
        {label}
        {required && <span className="ml-1 text-primary-600">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1 flex items-center gap-1 text-[11px] text-primary-700">
          <i className="ri-error-warning-line" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-[11px] text-foreground-400">{hint}</p>
      )}
    </div>
  );
}

export function TextInput({
  hasError,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  return <input className={`${fieldClass(hasError)} box-border ${className}`} {...props} />;
}

export function SelectInput({
  hasError,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean; children?: React.ReactNode }) {
  return (
    <select className={`${fieldClass(hasError)} box-border cursor-pointer ${className}`} {...props}>
      {children}
    </select>
  );
}

export function TextArea({
  hasError,
  className = "",
  maxLength = 500,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }) {
  return (
    <textarea
      maxLength={maxLength}
      className={`${fieldClass(hasError)} box-border min-h-[88px] resize-y ${className}`}
      {...props}
    />
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-md border border-primary-300 bg-primary-50 px-3 py-2 text-xs text-primary-800">
      <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}