import { useState, type FormEvent } from "react";
import BrandLogo from "@/components/feature/BrandLogo";
import Button from "@/components/base/Button";
import { Field, FormError, TextInput } from "@/components/base/FormField";
import { requestPasswordReset, resendConfirmation, signIn, signUp } from "@/lib/nexora/auth";
import type { SessionUser } from "@/lib/nexora/types";

type Mode = "login" | "signup";

export default function LoginScreen({ onLogin }: { onLogin: (user: SessionUser) => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setInfo("");
    setPassword("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const cleanEmail = email.trim();
    if (!cleanEmail) return setError("Escribe tu correo de acceso.");
    if (!password.trim()) return setError("Escribe tu contraseña.");
    if (mode === "signup" && !name.trim()) return setError("Escribe tu nombre completo.");
    if (password.trim().length < 6) return setError("La contraseña debe tener al menos 6 caracteres.");

    setBusy(true);
    setError("");
    setInfo("");
    try {
      const result = mode === "login" ? await signIn(cleanEmail, password) : await signUp(name, cleanEmail, password);
      if (result.session) {
        onLogin(result.session);
        return;
      }
      if (result.needsConfirmation) {
        setPendingEmail(cleanEmail);
        setInfo("Cuenta creada. Revisa tu correo y confirma el enlace para poder entrar al panel.");
      } else if (result.needsApproval) {
        setInfo("Tu acceso quedó registrado. La dirección de Nexora debe aprobarlo y asignarte un rol para entrar.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "No pudimos completar el acceso.";
      if (message.toLowerCase().includes("confirma tu correo")) setPendingEmail(cleanEmail);
      setError(message);
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setError("Escribe tu correo para enviarte el enlace de recuperación.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await requestPasswordReset(email);
      setInfo("Te enviamos un enlace para restablecer tu contraseña. Revisa tu correo.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos enviar el enlace de recuperación.");
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setError("Escribe tu correo para reenviarte la confirmación.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await resendConfirmation(email);
      setPendingEmail(email.trim());
      setInfo("Te enviamos un nuevo correo de confirmación. Revisa también la carpeta de spam.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos reenviar el correo de confirmación.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background-100 lg:flex-row">
      <aside className="brand-ink relative flex flex-col justify-between overflow-hidden bg-foreground-950 px-6 py-8 text-background-100 lg:w-[44%] lg:px-12 lg:py-12">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-700/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-accent-600/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <BrandLogo tone="light" size="lg" />
          <p className="mt-6 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-accent-400">
            <span className="h-px w-5 bg-accent-500/70" aria-hidden="true" />
            Panel administrativo privado
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-background-300">
            Un solo lugar para clientes, suscripciones, pagos, proyectos y soporte. Este panel es de uso
            interno del equipo de Nexora.
          </p>
        </div>
        <div className="relative mt-10 hidden gap-6 text-[11px] text-background-400 lg:flex">
          <span className="flex items-center gap-1.5">
            <i className="ri-lock-2-line text-accent-500" aria-hidden="true" /> Acceso restringido
          </span>
          <span className="flex items-center gap-1.5">
            <i className="ri-shield-keyhole-line text-accent-500" aria-hidden="true" /> Permisos por rol
          </span>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-10 md:px-8">
        <div className="w-full max-w-md">
          <BrandLogo tone="dark" size="md" className="mb-6 lg:hidden" />
          <p className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-primary-700">
            <span className="h-px w-4 bg-accent-500" aria-hidden="true" />
            Bienvenido de nuevo
          </p>
          <h1 className="text-2xl font-semibold text-foreground-950">
            {mode === "login" ? "Iniciar sesión" : "Crear acceso al panel"}
          </h1>
          <p className="mt-1.5 text-sm text-foreground-500">
            {mode === "login"
              ? "Entra con el correo y la contraseña de tu cuenta de equipo."
              : "Registra tu cuenta. La dirección de Nexora aprobará tu rol."}
          </p>

          {mode === "login" && (
            <p className="mt-3 flex items-start gap-2 rounded-md border border-background-200 bg-background-50 px-3 py-2 text-[11px] leading-relaxed text-foreground-600">
              <i className="ri-shield-keyhole-line mt-0.5 text-primary-600" aria-hidden="true" />
              <span>
                Acceso de control: si aún no tienes cuenta, escribe uno de los correos autorizados y la
                contraseña que elijas. El acceso se crea al pulsar <strong>Entrar al panel</strong>.
              </span>
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === "signup" && (
              <Field label="Nombre completo" htmlFor="login-name" required>
                <TextInput
                  id="login-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Ej. Ana Lucía Mora"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError("");
                  }}
                />
              </Field>
            )}

            <Field label="Correo de acceso" htmlFor="login-email" required>
              <TextInput
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nombre@nexoradigital.com"
                value={email}
                hasError={Boolean(error)}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
              />
            </Field>

            <Field label="Contraseña" htmlFor="login-password" required>
              <div className="relative">
                <TextInput
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                  value={password}
                  hasError={Boolean(error)}
                  className="pr-10"
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                  title={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex w-9 cursor-pointer items-center justify-center text-foreground-500 hover:text-foreground-800"
                >
                  <i
                    className={`${showPassword ? "ri-eye-line" : "ri-eye-off-line"} text-[15px]`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </Field>

            {error && <FormError message={error} />}

            {info && (
              <div className="flex items-start gap-2 rounded-md border border-accent-300 bg-accent-50 px-3 py-2 text-[11px] leading-relaxed text-accent-950">
                <i className="ri-information-line mt-0.5" aria-hidden="true" />
                <span>{info}</span>
              </div>
            )}

            {pendingEmail && (
              <button
                type="button"
                onClick={handleResend}
                disabled={busy}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-background-300 bg-background-50 px-3 py-2 text-[11px] font-medium text-foreground-800 hover:bg-background-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <i className="ri-mail-send-line" aria-hidden="true" /> Reenviar correo de confirmación
              </button>
            )}

            <Button type="submit" className="w-full" icon="ri-login-box-line" disabled={busy}>
              {busy ? "Verificando…" : mode === "login" ? "Entrar al panel" : "Crear mi acceso"}
            </Button>

            <div className="flex flex-col items-center gap-3 pt-1 text-[11px]">
              <button
                type="button"
                onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                className="cursor-pointer font-medium text-primary-700 hover:text-primary-800"
              >
                {mode === "login" ? "¿Primera vez? Crear acceso al panel" : "Ya tengo cuenta, iniciar sesión"}
              </button>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={busy}
                  className="cursor-pointer text-foreground-500 hover:text-foreground-800"
                >
                  Olvidé mi contraseña
                </button>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}