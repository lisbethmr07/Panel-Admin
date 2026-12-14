import { Link, useLocation } from "react-router-dom";

export default function NotFound() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background-100 px-4 text-center">
      <p className="font-heading text-[64px] font-semibold leading-none text-primary-300 md:text-[96px]">404</p>
      <h1 className="mt-3 text-xl font-semibold text-foreground-950">Esta página no existe</h1>
      <p className="mt-1.5 text-sm text-foreground-500">
        No encontramos <span className="font-medium text-foreground-700">{location.pathname}</span> dentro del
        panel.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-background-50 hover:bg-primary-700"
      >
        <i className="ri-arrow-left-line" aria-hidden="true" />
        Ir al inicio del panel
      </Link>
    </div>
  );
}