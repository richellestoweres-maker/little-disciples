// Shared actions the teacher can take during a session (save progress, finish a lesson, and so on).
// Used by the live voice session and by the Development Mode practice screen.
import { useRef } from "react";
import { store } from "../data/store";
import type { LessonStep, ParentAlert } from "../types";

export type SessionInfo = { childId: string; sessionId: string | null };

export function useSessionTools(info: SessionInfo) {
  const ref = useRef(info);
  ref.current = info;
  const summaries = useRef<string[]>([]);

  return {
    summaries,
    async saveProgress(p: { lesson_id?: string; step?: string; question_index?: number; note?: string }) {
      if (!p.lesson_id) return "Missing lesson id";
      const step = (["story", "questions", "application", "prayer"].includes(p.step ?? "") ? p.step : "story") as LessonStep;
      await store.saveProgress(ref.current.childId, p.lesson_id, step, Number(p.question_index ?? 0), String(p.note ?? ""));
      return "Saved";
    },
    async completeLesson(p: { lesson_id?: string; summary?: string }) {
      if (!p.lesson_id) return "Missing lesson id";
      const summary = String(p.summary ?? "");
      if (summary) summaries.current.push(summary);
      const next = await store.completeLesson(ref.current.childId, p.lesson_id, summary);
      return next ? `Lesson complete. Next time the child will start the next lesson (${next}). Do not start it now unless more than five minutes remain.` : "Lesson complete. This was the last lesson available right now.";
    },
    async updateVerse(p: { reference?: string; status?: string }) {
      if (!p.reference) return "Missing reference";
      await store.setVerse(ref.current.childId, p.reference, p.status === "memorized" ? "memorized" : "learning");
      return "Recorded";
    },
    async flagForParent(p: { category?: string; summary?: string }) {
      const cat = (["safety", "distress", "big_question", "other"].includes(p.category ?? "") ? p.category : "other") as ParentAlert["category"];
      await store.addAlert(ref.current.childId, cat, String(p.summary ?? "The teacher flagged something for you to follow up on."));
      return "The parent has been notified privately. Continue gently and follow the safety instructions.";
    },
  };
}
