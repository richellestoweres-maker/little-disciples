// The two teachers a child can pick.
// Teacher Hope uses Richelle's own cloned voice. Teacher Sam uses an ElevenLabs premade voice.
export type Teacher = { id: "hope" | "sam"; name: string; voiceId: string; look: "woman" | "man" };

export const TEACHERS: Teacher[] = [
  { id: "hope", name: "Teacher Hope", voiceId: "XZ988VQy1tsc922q4X61", look: "woman" },
  { id: "sam", name: "Teacher Sam", voiceId: "iP95p4xoKVk53GoZ742B", look: "man" },
];

// Voice IDs used before, so profiles saved with them still map to the right teacher.
const OLD_VOICES: Record<string, Teacher["id"]> = { EXAVITQu4vr4xnSDxMaL: "hope" };

export function teacherFor(voiceId: string | null | undefined): Teacher {
  const id = voiceId ? OLD_VOICES[voiceId] : undefined;
  return TEACHERS.find((t) => t.voiceId === voiceId || t.id === id) ?? TEACHERS[0];
}
