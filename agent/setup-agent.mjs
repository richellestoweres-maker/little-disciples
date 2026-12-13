// Creates (or updates) the Little Disciples voice agent in your ElevenLabs account.
//
// Run from the project folder:
//   Windows PowerShell:  $env:ELEVENLABS_API_KEY="your key"; $env:ELEVENLABS_VOICE_ID="voice id"; npm run setup-agent
//   Mac or Linux:        ELEVENLABS_API_KEY=your key ELEVENLABS_VOICE_ID=voice id npm run setup-agent
//
// It prints the agent ID. Put that ID in Supabase as the ELEVENLABS_AGENT_ID secret.
// Running it again updates the same agent instead of making a new one.

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = path.join(here, ".agent-output.json");
const API = "https://api.elevenlabs.io";
const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "";

if (!KEY) {
  console.error("Please set ELEVENLABS_API_KEY first. See the comments at the top of this file.");
  process.exit(1);
}

async function call(method, url, body) {
  const res = await fetch(API + url, {
    method,
    headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} failed (${res.status}): ${text}`);
  return text ? JSON.parse(text) : {};
}

const str = (description) => ({ type: "string", description });
const int = (description) => ({ type: "integer", description });
const enumOf = (description, values) => ({ type: "string", description, enum: values });

const TOOLS = [
  {
    name: "save_progress",
    description: "Save where the child is in the current lesson. Call after the story, after the questions, and after the application.",
    parameters: {
      type: "object",
      properties: {
        lesson_id: str("The lesson id from the lesson material"),
        step: enumOf("Which part was just finished", ["story", "questions", "application", "prayer"]),
        question_index: int("How many comprehension questions have been answered"),
        note: str("A short neutral note for the parent, no personal details"),
      },
      required: ["lesson_id", "step"],
    },
  },
  {
    name: "complete_lesson",
    description: "Mark the current lesson finished so the next session starts with the next story.",
    parameters: {
      type: "object",
      properties: { lesson_id: str("The lesson id"), summary: str("One or two sentences for the parent about what the child learned") },
      required: ["lesson_id", "summary"],
    },
  },
  {
    name: "update_verse",
    description: "Record memory verse practice.",
    parameters: {
      type: "object",
      properties: { reference: str("Verse reference, for example Genesis 1:1"), status: enumOf("Progress", ["learning", "memorized"]) },
      required: ["reference", "status"],
    },
  },
  {
    name: "read_bible",
    description: "Get the exact Bible text for a passage in the family's translation. Call before quoting, reading or retelling any passage.",
    parameters: {
      type: "object",
      properties: {
        book: str("Book name, for example Genesis, Psalms, 1 Samuel, John, Revelation"),
        chapter: int("Chapter number"),
        start_verse: int("First verse, optional, defaults to 1"),
        end_verse: int("Last verse, optional. At most 40 verses are returned at once"),
      },
      required: ["book", "chapter"],
    },
  },
  {
    name: "get_time_remaining",
    description: "Get how many seconds are left in the session.",
    parameters: { type: "object", properties: {}, required: [] },
  },
  {
    name: "flag_for_parent",
    description: "Privately notify the parent about something important. Follow the safety rules in the instructions.",
    parameters: {
      type: "object",
      properties: {
        category: enumOf("Type", ["safety", "distress", "big_question", "other"]),
        summary: str("A short plain summary for the parent"),
      },
      required: ["category", "summary"],
    },
  },
  {
    name: "end_session",
    description: "End the session after saying goodbye. Only when time is up or a parent asks to stop.",
    parameters: {
      type: "object",
      properties: { reason: enumOf("Why", ["time_up", "parent_request", "child_done"]), summary: str("One or two sentences for the parent") },
      required: ["reason"],
    },
  },
];

// Every {{variable}} in the prompt needs a placeholder value.
const PLACEHOLDERS = {
  teacher_name: "Miss Hope",
  child_name: "friend",
  child_age: 6,
  age_group_label: "Faith Explorers",
  age_guidance: "Use simple words.",
  session_mode: "adventure",
  mode_instructions: "Teach the lesson.",
  session_minutes: 10,
  lesson_context: "None",
  progress_context: "None",
  tradition: "nondenominational",
  tradition_notes: "",
  translation: "World English Bible",
};

async function main() {
  const prompt = await readFile(path.join(here, "system-prompt.md"), "utf8");
  const saved = existsSync(OUTPUT) ? JSON.parse(await readFile(OUTPUT, "utf8")) : { tools: {} };
  const agentId = process.env.ELEVENLABS_AGENT_ID || saved.agentId;

  // Reuse tools that already exist in the account (matched by name), so re-running never makes duplicates.
  try {
    const existing = await call("GET", "/v1/convai/tools");
    for (const item of existing.tools ?? []) {
      const n = item.tool_config?.name;
      if (n && TOOLS.some((t) => t.name === n) && !saved.tools[n]) saved.tools[n] = item.id;
    }
  } catch (e) {
    console.log("Could not list existing tools, creating new ones.");
  }

  const toolIds = [];
  for (const t of TOOLS) {
    const tool_config = {
      type: "client",
      name: t.name,
      description: t.description,
      parameters: t.parameters,
      expects_response: true,
      response_timeout_secs: 10,
    };
    const existing = saved.tools[t.name];
    if (existing) {
      await call("PATCH", `/v1/convai/tools/${existing}`, { tool_config });
      toolIds.push(existing);
      console.log(`Updated tool ${t.name}`);
    } else {
      const created = await call("POST", "/v1/convai/tools", { tool_config });
      saved.tools[t.name] = created.id;
      toolIds.push(created.id);
      console.log(`Created tool ${t.name}`);
    }
  }

  const conversation_config = {
    agent: {
      first_message: "Hi {{child_name}}! It's {{teacher_name}}. Are you ready to learn about God together?",
      language: "en",
      prompt: { prompt, llm: "claude-haiku-5-5", temperature: 0.4, tool_ids: toolIds },
      dynamic_variables: { dynamic_variable_placeholders: PLACEHOLDERS },
    },
    turn: {
      turn_timeout: 15, // waits up to 15 seconds of silence before gently checking in
      turn_eagerness: "patient", // waits longer before deciding a child has finished speaking
      silence_end_call_timeout: -1, // never hang up just because of silence
      turn_model: "turn_v3", // newer, better end-of-speech detection
    },
    tts: {
      model_id: "eleven_turbo_v2", // richer than flash, still allowed for English agents
      ...(VOICE_ID ? { voice_id: VOICE_ID } : {}),
      stability: 0.3, // lower = more rise and fall, more emotion
      similarity_boost: 0.55, // lower softens harsh T, P and K sounds
      speed: 0.95,
    },
    conversation: {
      max_duration_seconds: 2700,
      // "interruption" is left out on purpose: the teacher finishes her sentence before listening.
      // On speakerphones her own voice was echoing back into the mic and cutting her off.
      client_events: [
        "conversation_initiation_metadata",
        "audio",
        "user_transcript",
        "agent_response",
        "agent_response_correction",
        "client_tool_call",
        "agent_tool_response",
        "vad_score",
      ],
    },
    // Helps speech recognition catch Bible names that children say.
    asr: {
      keywords: [
        "Noah", "Abraham", "Abram", "Sarah", "Isaac", "Rebekah", "Jacob", "Esau", "Joseph", "Pharaoh",
        "Moses", "Miriam", "Aaron", "Cain", "Abel", "Eden", "Babel", "manna", "ark", "Egypt", "Israelites",
        "Jesus", "amen", "heaven", "Bible", "Genesis", "Exodus", "David", "Goliath", "Daniel", "Jonah",
      ],
    },
  };

  const platform_settings = {
    auth: { enable_auth: true }, // only your backend can start conversations
    privacy: { record_voice: false, retention_days: 30 },
    overrides: {
      conversation_config_override: {
        agent: { first_message: true },
        tts: { voice_id: true },
        conversation: { max_duration_seconds: true },
      },
    },
  };

  let id = agentId;
  if (id) {
    await call("PATCH", `/v1/convai/agents/${id}`, { name: "Little Disciples Teacher", conversation_config, platform_settings });
    console.log("Updated agent", id);
  } else {
    const created = await call("POST", "/v1/convai/agents/create", { name: "Little Disciples Teacher", conversation_config, platform_settings });
    id = created.agent_id;
    console.log("Created agent", id);
  }

  saved.agentId = id;
  await writeFile(OUTPUT, JSON.stringify(saved, null, 2));
  console.log("\nDone. Your agent ID is:\n  " + id + "\nAdd it to Supabase as the secret ELEVENLABS_AGENT_ID.");
  if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, `agent_id=${id}\n`, { flag: "a" });
  if (process.env.GITHUB_STEP_SUMMARY) {
    await writeFile(process.env.GITHUB_STEP_SUMMARY, `## Voice agent ready\n\nAgent ID: \`${id}\`\n\nAdd it to Supabase as the secret ELEVENLABS_AGENT_ID, and to GitHub as the variable ELEVENLABS_AGENT_ID.\n`, { flag: "a" });
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
