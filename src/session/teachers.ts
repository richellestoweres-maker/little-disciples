// The two teachers a child can pick.
// Miss Hope uses ElevenLabs' premade Jessica voice (playful, bright, warm). Teacher Sam uses a premade voice too.
export type Teacher = { id: "hope" | "sam"; name: string; voiceId: string; look: "woman" | "man" };

export const TEACHERS: Teacher[] = [
  { id: "hope", name: "Miss Hope", voiceId: "cgSgspJ2msm6clMCkdW9", look: "woman" },
  { id: "sam", name: "Teacher Sam", voiceId: "iP95p4xoKVk53GoZ742B", look: "man" },
];

// Voice IDs used before, so profiles saved with them still map to the right teacher.
const OLD_VOICES: Record<string, Teacher["id"]> = { EXAVITQu4vr4xnSDxMaL: "hope", XZ988VQy1tsc922q4X61: "hope", "2eKFnlsSaoL9GLzysYm6": "hope" };

export function teacherFor(voiceId: string | null | undefined): Teacher {
  const id = voiceId ? OLD_VOICES[voiceId] : undefined;
  return TEACHERS.find((t) => t.voiceId === voiceId || t.id === id) ?? TEACHERS[0];
}
