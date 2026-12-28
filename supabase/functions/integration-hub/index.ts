import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL"), anonKey = Deno.env.get("SUPABASE_ANON_KEY"), serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), authHeader = req.headers.get("Authorization");
  if (!url || !anonKey || !serviceKey || !authHeader) return json({ error: "server_configuration_error" }, 500);
  const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: "unauthorized" }, 401);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let body: { action?: string; provider?: string };
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }
  if (body.action === "list") {
    const { data, error } = await admin.from("user_integrations").select("id,provider,external_account_id,account_label,scopes,status,connected_at,expires_at,updated_at").eq("user_id", userData.user.id).order("connected_at", { ascending: false });
    if (error) return json({ error: "integration_list_failed" }, 500);
    return json({ integrations: data ?? [] });
  }
  if (body.action === "disconnect") {
    const provider = body.provider?.trim().toLowerCase() ?? "";
    if (!/^[a-z][a-z0-9_-]{1,39}$/.test(provider)) return json({ error: "invalid_provider" }, 400);
    const { error } = await admin.rpc("integration_remove_connection", { p_user_id: userData.user.id, p_provider: provider });
    if (error) return json({ error: "integration_disconnect_failed" }, 500);
    return json({ ok: true, provider });
  }
  if (body.action === "connect") return json({ error: "provider_oauth_not_configured", message: "Provider OAuth credentials must be configured before connecting.", provider: body.provider ?? null }, 409);
  return json({ error: "unsupported_action" }, 400);
});
