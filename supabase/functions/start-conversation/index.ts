// Starts a live voice session for one child.
// The ElevenLabs API key lives only here, as a Supabase secret. The app never sees it.
//
// Request body: { childId: string, mode: string, lessonId?: string, plannedMinutes: number }
// Response:     { conversationToken: string, sessionId: string }

import { corsHeaders, json, parentClient, requireEnv } from "../_shared/http.ts";

const MODES = new Set(["adventure", "pray", "ask", "grow", "bedtime", "explore"]);
const MAX_SESSIONS_PER_CHILD_PER_DAY = Number(Deno.env.get("MAX_SESSIONS_PER_DAY") ?? "12");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const parent = await parentClient(req);
  if (!parent) return json({ error: "Please sign in as a parent first." }, 401);
  const { client, userId } = parent;

  // While testing, set the ALLOWED_PARENT_EMAILS secret (comma separated) so only those
  // accounts can use voice and spend ElevenLabs credits. Leave it unset at launch.
  const allowList = (Deno.env.get("ALLOWED_PARENT_EMAILS") ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (allowList.length) {
    const { data: u } = await client.auth.getUser();
    if (!allowList.includes((u.user?.email ?? "").toLowerCase())) {
      return json({ error: "Voice is in private testing right now." }, 403);
    }
  }

  let body: { childId?: string; mode?: string; lessonId?: string; plannedMinutes?: number };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  const { childId, mode, lessonId } = body;
  const plannedMinutes = Math.round(Number(body.plannedMinutes ?? 10));
  if (!childId || !mode || !MODES.has(mode)) return json({ error: "Missing child or mode" }, 400);
  if (!(plannedMinutes >= 3 && plannedMinutes <= 45)) return json({ error: "Session length must be 3 to 45 minutes" }, 400);

  // Parent consent must be recorded before any child talks to the AI.
  const { data: parentRow } = await client.from("parents").select("consent_given_at").eq("id", userId).single();
  if (!parentRow?.consent_given_at) return json({ error: "Parent consent is required first." }, 403);

  // Row level security means this only returns the child if it belongs to this parent.
  const { data: child, error: childErr } = await client.from("children").select("id").eq("id", childId).single();
  if (childErr || !child) return json({ error: "Child profile not found" }, 404);

  // Simple daily cap to protect your ElevenLabs credits.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await client
    .from("sessions")
    .select("id", { count: "exact", head: true })
    .eq("child_id", childId)
    .gte("started_at", since);
  if ((count ?? 0) >= MAX_SESSIONS_PER_CHILD_PER_DAY) {
    return json({ error: "That is a lot of sessions today. Please try again tomorrow." }, 429);
  }

  const apiKey = requireEnv("ELEVENLABS_API_KEY");
  const agentId = requireEnv("ELEVENLABS_AGENT_ID");
  const tokenRes = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${encodeURIComponent(agentId)}`,
    { headers: { "xi-api-key": apiKey } },
  );
  if (!tokenRes.ok) {
    console.error("ElevenLabs token error", tokenRes.status, await tokenRes.text());
    return json({ error: "The voice service is not available right now." }, 502);
  }
  const { token } = await tokenRes.json();

  const { data: session, error: sessErr } = await client
    .from("sessions")
    .insert({ child_id: childId, mode, lesson_id: lessonId ?? null, planned_minutes: plannedMinutes })
    .select("id")
    .single();
  if (sessErr || !session) return json({ error: "Could not start the session" }, 500);

  return json({ conversationToken: token, sessionId: session.id });
});
