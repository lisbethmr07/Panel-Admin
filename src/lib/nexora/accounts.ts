import { supabase } from "@/lib/supabase/client";
import type { Role } from "@/lib/nexora/types";

interface FunctionPayload {
  ok?: boolean;
  error?: string;
  userId?: string;
}

async function invokeManageUser(body: Record<string, unknown>): Promise<FunctionPayload> {
  const { data, error } = await supabase.functions.invoke("manage-user", { body });

  if (error) {
    let message = error.message;
    try {
      const payload = (await (error as { context?: Response }).context?.json?.()) as
        | { error?: string }
        | undefined;
      if (payload?.error) message = payload.error;
    } catch {
      /* sin cuerpo JSON utilizamos el mensaje original */
    }
    throw new Error(message);
  }

  const payload = (data ?? {}) as FunctionPayload;
  if (payload.error) throw new Error(payload.error);
  return payload;
}

export interface CreateAccountInput {
  name: string;
  email: string;
  password: string;
  role: Role;
  permissions: string[];
}

/** Crea una cuenta con acceso al panel. Solo disponible para Control total. */
export async function createUserAccount(input: CreateAccountInput): Promise<void> {
  await invokeManageUser({
    action: "create",
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role,
    permissions: input.permissions,
  });
}

/** Elimina definitivamente el acceso de una cuenta. Solo disponible para Control total. */
export async function deleteUserAccount(userId: string): Promise<void> {
  await invokeManageUser({ action: "delete", userId });
}