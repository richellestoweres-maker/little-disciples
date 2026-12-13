import type { Milestone } from "../types";
import { LESSONS } from "./lessons";

// Milestones celebrate learning and showing up. They never measure how much God loves a child.
export const MILESTONES: (Milestone & { earned: (s: JourneyStats) => boolean })[] = [
  { id: "first-step", title: "First Step", emoji: "👣", description: "Finished your first Bible adventure", earned: (s) => s.lessonsDone >= 1 },
  { id: "creation-explorer", title: "Creation Explorer", emoji: "🌍", description: "Learned how God made everything", earned: (s) => s.doneIds.includes("gen-01-creation") },
  { id: "promise-keeper", title: "Rainbow Remember-er", emoji: "🌈", description: "Learned how God keeps His promises to Noah", earned: (s) => s.doneIds.includes("gen-04-noah") },
  { id: "genesis-adventurer", title: "Genesis Adventurer", emoji: "🧭", description: "Finished every story in Genesis", earned: (s) => LESSONS.filter((l) => l.book === "Genesis").every((l) => s.doneIds.includes(l.id)) },
  { id: "kindness-champion", title: "Kindness Champion", emoji: "💛", description: "Learned about forgiveness with Joseph", earned: (s) => s.doneIds.includes("gen-13-joseph-forgives") },
  { id: "scripture-superstar", title: "Scripture Superstar", emoji: "⭐", description: "Memorized three Bible verses", earned: (s) => s.versesMemorized >= 3 },
  { id: "prayer-builder", title: "Prayer Builder", emoji: "🙏", description: "Practiced praying five times", earned: (s) => s.prayerSessions >= 5 },
  { id: "exodus-explorer", title: "Exodus Explorer", emoji: "🌊", description: "Walked through the Red Sea story", earned: (s) => s.doneIds.includes("exo-04-red-sea") },
];

export type JourneyStats = {
  lessonsDone: number;
  doneIds: string[];
  versesMemorized: number;
  prayerSessions: number;
};
