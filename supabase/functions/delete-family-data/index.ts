// Parent-controlled deletion.
// 1. Deletes every ElevenLabs conversation record linked to this family's sessions.
// 2. Deletes all children, progress, alerts, sessions and prayer requests.
// The parent account itself stays so they can sign in again; they can delete it from Supabase Auth.

// Self-contained so it can be pasted straight into the Supabase dashboard editor.
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// A Supabase client that acts as the signed-in parent, so row level security applies.
export async function parentClient(req: Request): Promise<{ client: SupabaseClient; userId: string } | null> {
  const auth = req.headers.get("Authorization");
  if (!auth) return null;
  const client = createClient(Deno.env.get("SUPABASE_URL")!, publicKey(), {
    global: { headers: { Authorization: auth } },
  });
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return { client, userId: data.user.id };
}

// Works with both the older anon key and the newer publishable keys.
function publicKey(): string {
  const legacy = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
    const first = Object.values(keys)[0];
    if (typeof first === "string") return first;
  } catch {}
  throw new Error("No public Supabase key available");
}

export function requireEnv(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new Error(`Missing server secret ${name}`);
  return v;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parent = await parentClient(req);
  if (!parent) return json({ error: "Please sign in as a parent first." }, 401);
  const { client } = parent;

  const { data: sessions } = await client
    .from("sessions")
    .select("provider_conversation_id")
    .not("provider_conversation_id", "is", null);

  const apiKey = requireEnv("ELEVENLABS_API_KEY");
  let providerDeleted = 0;
  for (const s of sessions ?? []) {
    const id = s.provider_conversation_id as string;
    const r = await fetch(`https://api.elevenlabs.io/v1/convai/conversations/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "xi-api-key": apiKey },
    });
    if (r.ok || r.status === 404) providerDeleted++;
    else console.error("Could not delete provider conversation", id, r.status);
  }

  const { error } = await client.rpc("delete_family_data");
  if (error) return json({ error: "Could not delete family data" }, 500);

  return json({ ok: true, providerConversationsDeleted: providerDeleted });
});
