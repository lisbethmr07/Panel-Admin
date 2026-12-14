import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

/** Correos autorizados para el primer acceso de control total. */
const CONTROL_EMAILS = ["omarjolindo@gmail.com", "lisbethmartinez09@hotmail.com"];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

  try {
    const payload = await req.json().catch(() => ({}));
    const cleanEmail = String(payload?.email ?? "").trim().toLowerCase();
    const cleanName = String(payload?.name ?? "").trim();
    const cleanPassword = String(payload?.password ?? "");

    if (!CONTROL_EMAILS.includes(cleanEmail)) {
      return json({ error: "Este correo no está autorizado para el primer acceso." }, 403);
    }
    if (cleanPassword.length < 6) {
      return json({ error: "La contraseña debe tener al menos 6 caracteres." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return json({ error: "El backend no tiene configuradas sus credenciales." }, 500);
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const displayName = cleanName || cleanEmail.split("@")[0];

    let userId: string | null = null;
    let page = 1;
    while (page <= 5 && !userId) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) return json({ error: error.message }, 400);
      const found = data.users.find((user) => (user.email ?? "").toLowerCase() === cleanEmail);
      if (found) userId = found.id;
      if (data.users.length < 200) break;
      page += 1;
    }

    if (userId) {
      const { error } = await admin.auth.admin.updateUserById(userId, {
        password: cleanPassword,
        email_confirm: true,
        user_metadata: { full_name: displayName },
      });
      if (error) return json({ error: error.message }, 400);
    } else {
      const { data, error } = await admin.auth.admin.createUser({
        email: cleanEmail,
        password: cleanPassword,
        email_confirm: true,
        user_metadata: { full_name: displayName },
      });
      if (error) return json({ error: error.message }, 400);
      userId = data.user?.id ?? null;
    }

    if (!userId) return json({ error: "No pudimos crear el acceso." }, 400);

    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        email: cleanEmail,
        full_name: displayName,
        role: "control",
        active: true,
      },
      { onConflict: "id" },
    );
    if (profileError) return json({ error: profileError.message }, 400);

    return json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error inesperado al activar el acceso.";
    return json({ error: message }, 500);
  }
});
