// The two teachers a child can pick. Voices are ElevenLabs premade voices.
export type Teacher = { id: "hope" | "sam"; name: string; voiceId: string; look: "woman" | "man" };

export const TEACHERS: Teacher[] = [
  { id: "hope", name: "Teacher Hope", voiceId: "EXAVITQu4vr4xnSDxMaL", look: "woman" },
  { id: "sam", name: "Teacher Sam", voiceId: "iP95p4xoKVk53GoZ742B", look: "man" },
];

export function teacherFor(voiceId: string | null | undefined): Teacher {
  return TEACHERS.find((t) => t.voiceId === voiceId) ?? TEACHERS[0];
}
