import Constants, { ExecutionEnvironment } from "expo-constants";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const config = {
  supabaseUrl: SUPABASE_URL,
  supabaseAnonKey: SUPABASE_ANON_KEY,
  // Cloud mode: Supabase is connected, so accounts, saved progress and live voice are available.
  cloudEnabled: SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0,
  // Expo Go cannot load the native audio modules the voice SDK needs.
  isExpoGo: Constants.executionEnvironment === ExecutionEnvironment.StoreClient,
};

export type VoiceAvailability =
  | { ok: true }
  | { ok: false; reason: "no_backend" | "expo_go" | "web" };

export function voiceAvailability(platformOS: string): VoiceAvailability {
  if (platformOS === "web") return { ok: false, reason: "web" };
  if (config.isExpoGo) return { ok: false, reason: "expo_go" };
  if (!config.cloudEnabled) return { ok: false, reason: "no_backend" };
  return { ok: true };
}

export const VOICE_UNAVAILABLE_TEXT: Record<"no_backend" | "expo_go" | "web", string> = {
  no_backend:
    "Development Mode. Voice is not connected yet. Add your Supabase settings and set up the ElevenLabs agent to turn on live conversation.",
  expo_go:
    "Development Mode. Live voice needs the Little Disciples development build. Expo Go cannot run it.",
  web: "Development Mode. Live voice runs in the phone app only.",
};
