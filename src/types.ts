export type AgeGroup = "little_disciples" | "faith_explorers" | "kingdom_builders" | "rooted";

export const AGE_GROUPS: Record<AgeGroup, { label: string; ages: string; min: number; max: number }> = {
  little_disciples: { label: "Little Disciples", ages: "3 to 5", min: 3, max: 5 },
  faith_explorers: { label: "Faith Explorers", ages: "6 to 8", min: 6, max: 8 },
  kingdom_builders: { label: "Kingdom Builders", ages: "9 to 12", min: 9, max: 12 },
  rooted: { label: "Rooted", ages: "13 to 17", min: 13, max: 17 },
};

export const MIN_AGE = 3;
export const MAX_AGE = 17;

export function ageGroupFor(age: number): AgeGroup {
  if (age <= 5) return "little_disciples";
  if (age <= 8) return "faith_explorers";
  if (age <= 12) return "kingdom_builders";
  return "rooted";
}

export type Tradition =
  | "nondenominational"
  | "baptist"
  | "catholic"
  | "methodist"
  | "pentecostal"
  | "lutheran"
  | "presbyterian"
  | "orthodox"
  | "other";

export const TRADITIONS: { id: Tradition; label: string }[] = [
  { id: "nondenominational", label: "Nondenominational" },
  { id: "baptist", label: "Baptist" },
  { id: "catholic", label: "Catholic" },
  { id: "methodist", label: "Methodist" },
  { id: "pentecostal", label: "Pentecostal" },
  { id: "lutheran", label: "Lutheran" },
  { id: "presbyterian", label: "Presbyterian" },
  { id: "orthodox", label: "Orthodox" },
  { id: "other", label: "Other" },
];

export type Translation = "WEB" | "KJV";

// Public domain translations only, until licenses for others are in place.
export const TRANSLATIONS: { id: Translation; label: string }[] = [
  { id: "WEB", label: "World English Bible" },
  { id: "KJV", label: "King James Version" },
];

export type ChildProfile = {
  id: string;
  name: string;
  age: number;
  translation: Translation;
  tradition: Tradition;
  traditionNotes: string;
  voiceId: string | null;
  defaultMinutes: number;
  bedtime: string | null; // "19:30"
  nudgeTime: string | null; // "07:30", null means no daily nudge
  nudgeMode: SessionMode;
  currentLessonId: string;
  createdAt: string;
};

export type LessonStep = "story" | "questions" | "application" | "prayer" | "done";

export type LessonProgress = {
  childId: string;
  lessonId: string;
  step: LessonStep;
  questionIndex: number;
  completed: boolean;
  completedAt: string | null;
  note: string;
  updatedAt: string;
};

export type SessionMode = "adventure" | "pray" | "ask" | "grow" | "bedtime" | "explore" | "games";

// Name is optional. Use this anywhere a name is shown or spoken.
export function displayName(c: { name: string }) {
  return c.name.trim() || "Friend";
}

export type SessionLog = {
  id: string;
  childId: string;
  mode: SessionMode;
  lessonId: string | null;
  startedAt: string;
  endedAt: string | null;
  plannedMinutes: number;
  summary: string;
  topics: string[];
};

export type ParentAlert = {
  id: string;
  childId: string;
  category: "safety" | "distress" | "big_question" | "other";
  summary: string;
  createdAt: string;
  acknowledged: boolean;
};

export type VerseProgress = {
  childId: string;
  reference: string;
  status: "learning" | "memorized";
  updatedAt: string;
};

export type Milestone = { id: string; title: string; description: string; emoji: string };
