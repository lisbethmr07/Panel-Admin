import { supabase } from "@/lib/supabase/client";
import type { ProfileRow } from "@/lib/nexora/api";
import { clearSession, saveSession } from "@/lib/nexora/session";
import type { Role, SessionUser } from "@/lib/nexora/types";
import { ROLE_LABEL } from "@/lib/nexora/users";

/** Correos con acceso de control total desde el primer inicio de sesión. */
export const CONTROL_EMAILS = ["omarjolindo@gmail.com", "lisbethmartinez09@hotmail.com"];

const PANEL_ROLES: Role[] = ["control", "admin", "finanzas", "soporte"];

function translateAuthError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) return "El correo o la contraseña no son correctos.";
  if (normalized.includes("email not confirmed")) return "Confirma tu correo antes de entrar al panel.";
  if (normalized.includes("user already registered")) return "Ya existe una cuenta con ese correo.";
  if (normalized.includes("password should be at least")) return "La contraseña debe tener al menos 6 caracteres.";
  if (normalized.includes("unable to validate email")) return "El correo no tiene un formato válido.";
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Demasiados intentos. Espera un momento y vuelve a intentar.";
  }
  return message;
}

function toSessionUser(profile: ProfileRow): SessionUser | null {
  if (!profile.active) return null;
  const role = profile.role as Role;
  if (!PANEL_ROLES.includes(role)) return null;
  return {
    id: profile.id,
    name: profile.full_name || profile.email,
    email: profile.email,
    role,
    roleLabel: ROLE_LABEL[role],
    permissions: Array.isArray(profile.permissions) ? profile.permissions : [],
  };
}

/** Devuelve el perfil del usuario autenticado y lo crea si todavía no existe. */
export async function ensureProfile(): Promise<ProfileRow | null> {
  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;
  if (!user) return null;

  const { data: existing } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (existing) return existing as ProfileRow;

  const email = (user.email ?? "").toLowerCase();
  const role = CONTROL_EMAILS.includes(email) ? "control" : "pendiente";
  const fullName = (user.user_metadata?.full_name as string | undefined)?.trim() || email.split("@")[0];

  const { data: created, error } = await supabase
    .from("profiles")
    .insert({ id: user.id, email, full_name: fullName, role })
    .select("*")
    .maybeSingle();

  if (error) return null;
  return (created ?? null) as ProfileRow | null;
}

export interface AuthOutcome {
  session: SessionUser | null;
  needsConfirmation?: boolean;
  needsApproval?: boolean;
}

/** Activa la cuenta de control directamente, sin depender del correo de confirmación. */
async function activateControlAccess(email: string, password: string, name = ""): Promise<void> {
  const { error } = await supabase.functions.invoke("bootstrap-admin", {
    body: { email, password, name },
  });
  if (!error) return;
  let message = error.message;
  try {
    const payload = await (error as { context?: Response }).context?.json?.();
    if (payload && typeof payload.error === "string") message = payload.error;
  } catch {
    /* si no hay cuerpo JSON usamos el mensaje original */
  }
  throw new Error(message);
}

export async function signIn(email: string, password: string): Promise<AuthOutcome> {
  const cleanEmail = email.trim().toLowerCase();
  const isControl = CONTROL_EMAILS.includes(cleanEmail);

  let { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });

  if (error && isControl) {
    // Las cuentas de control pueden crearse o activarse en el primer acceso,
    // sin depender del correo de confirmación.
    const normalized = error.message.toLowerCase();
    const needsActivation =
      normalized.includes("email not confirmed") ||
      normalized.includes("invalid login credentials") ||
      normalized.includes("user not found");

    if (needsActivation) {
      try {
        await activateControlAccess(cleanEmail, password);
      } catch (activationError) {
        const activationMessage =
          activationError instanceof Error ? activationError.message : translateAuthError(error.message);
        throw new Error(activationMessage);
      }
      const retry = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      error = retry.error;
    }
  }

  if (error) {
    throw new Error(translateAuthError(error.message));
  }

  const profile = await ensureProfile();
  if (!profile) {
    await supabase.auth.signOut();
    throw new Error("No encontramos tu perfil en el panel. Contacta a la dirección de Nexora.");
  }
  if (!profile.active) {
    await supabase.auth.signOut();
    throw new Error("Tu cuenta está desactivada. Solicita la reactivación a la dirección de Nexora.");
  }
  const session = toSessionUser(profile);
  if (!session) {
    await supabase.auth.signOut();
    return { session: null, needsApproval: true };
  }
  saveSession(session);
  return { session };
}

export async function signUp(name: string, email: string, password: string): Promise<AuthOutcome> {
  const cleanEmail = email.trim().toLowerCase();

  if (CONTROL_EMAILS.includes(cleanEmail)) {
    await activateControlAccess(cleanEmail, password, name.trim());
    return signIn(cleanEmail, password);
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: { data: { full_name: name.trim() } },
  });
  if (error) throw new Error(translateAuthError(error.message));
  if (!data.session) return { session: null, needsConfirmation: true };

  const profile = await ensureProfile();
  if (!profile) {
    await supabase.auth.signOut();
    throw new Error("No pudimos crear tu perfil. Vuelve a intentarlo en un momento.");
  }
  const session = toSessionUser(profile);
  if (!session) {
    await supabase.auth.signOut();
    return { session: null, needsApproval: true };
  }
  saveSession(session);
  return { session };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
  clearSession();
}

/** Recupera la sesión activa al abrir el panel. */
export async function restoreSession(): Promise<SessionUser | null> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    clearSession();
    return null;
  }
  const profile = await ensureProfile();
  if (!profile) {
    clearSession();
    return null;
  }
  const session = toSessionUser(profile);
  if (!session) {
    clearSession();
    return null;
  }
  saveSession(session);
  return session;
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: window.location.origin,
  });
  if (error) throw new Error(translateAuthError(error.message));
}

/** Reenvía el correo de confirmación de una cuenta que quedó pendiente. */
export async function resendConfirmation(email: string): Promise<void> {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) throw new Error(translateAuthError(error.message));
}