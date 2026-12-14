import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ROLES = ["control", "admin", "finanzas", "soporte"];
const SECTIONS = ["clientes", "suscripciones", "pagos", "proyectos", "soporte"];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function cleanPermissions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.map((item) => String(item)).filter((item) => SECTIONS.includes(item))));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceKey) {
      return json({ error: "El backend no tiene configuradas sus credenciales." }, 500);
    }

    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.toLowerCase().startsWith("bearer ")) {
      return json({ error: "No autorizado." }, 401);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: userData, error: userError } = await authClient.auth.getUser(
      authHeader.replace(/^Bearer\s+/i, ""),
    );
    if (userError || !userData.user) return json({ error: "No autorizado." }, 401);

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: caller } = await admin
      .from("profiles")
      .select("role, active")
      .eq("id", userData.user.id)
      .maybeSingle();

    if (!caller || caller.role !== "control" || caller.active === false) {
      return json({ error: "Solo las cuentas de Control total pueden administrar usuarios." }, 403);
    }

    const payload = await req.json().catch(() => ({}));
    const action = String(payload?.action ?? "create");

    if (action === "create") {
      const email = String(payload?.email ?? "").trim().toLowerCase();
      const password = String(payload?.password ?? "");
      const name = String(payload?.name ?? "").trim();
      const role = ROLES.includes(String(payload?.role)) ? String(payload?.role) : "soporte";
      const permissions = cleanPermissions(payload?.permissions);

      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return json({ error: "El correo no tiene un formato válido." }, 400);
      }
      if (password.length < 6) {
        return json({ error: "La contraseña debe tener al menos 6 caracteres." }, 400);
      }

      const displayName = name || email.split("@")[0];
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: displayName },
      });

      if (createError) {
        const message = createError.message.toLowerCase().includes("already")
          ? "Ya existe una cuenta con ese correo."
          : createError.message;
        return json({ error: message }, 400);
      }

      const userId = created.user?.id;
      if (!userId) return json({ error: "No pudimos crear el acceso." }, 400);

      const { error: profileError } = await admin.from("profiles").upsert(
        { id: userId, email, full_name: displayName, role, active: true, permissions },
        { onConflict: "id" },
      );

      if (profileError) {
        await admin.auth.admin.deleteUser(userId);
        return json({ error: profileError.message }, 400);
      }

      return json({ ok: true, userId });
    }

    if (action === "delete") {
      const userId = String(payload?.userId ?? "");
      if (!userId) return json({ error: "Falta el usuario a eliminar." }, 400);
      if (userId === userData.user.id) {
        return json({ error: "No puedes eliminar tu propia cuenta." }, 400);
      }

      const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
      if (deleteError) return json({ error: deleteError.message }, 400);
      await admin.from("profiles").delete().eq("id", userId);
      return json({ ok: true });
    }

    return json({ error: "Acción no reconocida." }, 400);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error inesperado al administrar usuarios.";
    return json({ error: message }, 500);
  }
});
