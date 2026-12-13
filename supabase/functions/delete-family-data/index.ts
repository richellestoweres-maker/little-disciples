// Parent-controlled deletion.
// 1. Deletes every ElevenLabs conversation record linked to this family's sessions.
// 2. Deletes all children, progress, alerts, sessions and prayer requests.
// The parent account itself stays so they can sign in again; they can delete it from Supabase Auth.

import { corsHeaders, json, parentClient, requireEnv } from "../_shared/http.ts";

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
