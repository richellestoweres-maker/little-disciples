// One data layer, two backends:
//   CloudStore: Supabase (real accounts, synced progress, live voice)
//   LocalStore: Development Mode, saved on this device only
import AsyncStorage from "@react-native-async-storage/async-storage";
import { config } from "../config";
import { LESSONS, nextLesson } from "../curriculum/lessons";
import type {
  ChildProfile,
  LessonProgress,
  LessonStep,
  ParentAlert,
  SessionLog,
  SessionMode,
  VerseProgress,
} from "../types";
import { supabase } from "./supabase";

export type PrayerRequest = { id: string; text: string; answered: boolean; createdAt: string };

export type StartResult = { sessionId: string; conversationToken: string | null };

export interface Store {
  readonly kind: "cloud" | "local";
  currentParentEmail(): Promise<string | null>;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string): Promise<{ needsEmailConfirm: boolean }>;
  signOut(): Promise<void>;
  hasConsent(): Promise<boolean>;
  giveConsent(): Promise<void>;
  listChildren(): Promise<ChildProfile[]>;
  saveChild(child: Omit<ChildProfile, "id" | "createdAt"> & { id?: string }): Promise<ChildProfile>;
  deleteChild(id: string): Promise<void>;
  getProgress(childId: string): Promise<LessonProgress[]>;
  saveProgress(childId: string, lessonId: string, step: LessonStep, questionIndex: number, note: string): Promise<void>;
  completeLesson(childId: string, lessonId: string, summary: string): Promise<string | null>;
  startSession(childId: string, mode: SessionMode, lessonId: string | null, minutes: number, wantVoice: boolean): Promise<StartResult>;
  endSession(sessionId: string, summary: string, providerConversationId: string | null): Promise<void>;
  listSessions(childId: string): Promise<SessionLog[]>;
  addAlert(childId: string, category: ParentAlert["category"], summary: string): Promise<void>;
  listAlerts(): Promise<ParentAlert[]>;
  acknowledgeAlert(id: string): Promise<void>;
  setVerse(childId: string, reference: string, status: VerseProgress["status"]): Promise<void>;
  listVerses(childId: string): Promise<VerseProgress[]>;
  listPrayerRequests(): Promise<PrayerRequest[]>;
  addPrayerRequest(text: string): Promise<void>;
  removePrayerRequest(id: string): Promise<void>;
  deleteAllData(): Promise<void>;
}

const now = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

/* ----------------------------- Local (dev) ----------------------------- */

type LocalDb = {
  consent: boolean;
  children: ChildProfile[];
  progress: LessonProgress[];
  sessions: SessionLog[];
  alerts: ParentAlert[];
  verses: VerseProgress[];
  prayers: PrayerRequest[];
};
const KEY = "little-disciples-dev-db-v1";
const empty = (): LocalDb => ({ consent: false, children: [], progress: [], sessions: [], alerts: [], verses: [], prayers: [] });

class LocalStore implements Store {
  readonly kind = "local" as const;
  private async load(): Promise<LocalDb> {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  }
  private async save(db: LocalDb) {
    await AsyncStorage.setItem(KEY, JSON.stringify(db));
  }
  private async edit(fn: (db: LocalDb) => void) {
    const db = await this.load();
    fn(db);
    await this.save(db);
  }
  async currentParentEmail() {
    return "dev-mode@device";
  }
  async signIn() {}
  async signUp() {
    return { needsEmailConfirm: false };
  }
  async signOut() {}
  async hasConsent() {
    return (await this.load()).consent;
  }
  async giveConsent() {
    await this.edit((db) => (db.consent = true));
  }
  async listChildren() {
    return (await this.load()).children;
  }
  async saveChild(input: Omit<ChildProfile, "id" | "createdAt"> & { id?: string }) {
    let saved!: ChildProfile;
    await this.edit((db) => {
      const existing = input.id ? db.children.find((c) => c.id === input.id) : undefined;
      if (existing) {
        Object.assign(existing, input);
        saved = existing;
      } else {
        saved = { ...input, id: uid(), createdAt: now() } as ChildProfile;
        db.children.push(saved);
      }
    });
    return saved;
  }
  async deleteChild(id: string) {
    await this.edit((db) => {
      db.children = db.children.filter((c) => c.id !== id);
      db.progress = db.progress.filter((p) => p.childId !== id);
      db.sessions = db.sessions.filter((s) => s.childId !== id);
      db.alerts = db.alerts.filter((a) => a.childId !== id);
      db.verses = db.verses.filter((v) => v.childId !== id);
    });
  }
  async getProgress(childId: string) {
    return (await this.load()).progress.filter((p) => p.childId === childId);
  }
  async saveProgress(childId: string, lessonId: string, step: LessonStep, questionIndex: number, note: string) {
    await this.edit((db) => {
      const p = db.progress.find((x) => x.childId === childId && x.lessonId === lessonId);
      if (p) Object.assign(p, { step, questionIndex, note, updatedAt: now() });
      else db.progress.push({ childId, lessonId, step, questionIndex, note, completed: false, completedAt: null, updatedAt: now() });
    });
  }
  async completeLesson(childId: string, lessonId: string, summary: string) {
    const next = nextLesson(lessonId);
    await this.edit((db) => {
      const p = db.progress.find((x) => x.childId === childId && x.lessonId === lessonId);
      const done = { step: "done" as const, completed: true, completedAt: now(), note: summary, updatedAt: now() };
      if (p) Object.assign(p, done);
      else db.progress.push({ childId, lessonId, questionIndex: 0, ...done });
      const child = db.children.find((c) => c.id === childId);
      if (child && next && child.currentLessonId === lessonId) child.currentLessonId = next.id;
    });
    return next?.id ?? null;
  }
  async startSession(childId: string, mode: SessionMode, lessonId: string | null, minutes: number) {
    const id = uid();
    await this.edit((db) =>
      db.sessions.unshift({ id, childId, mode, lessonId, startedAt: now(), endedAt: null, plannedMinutes: minutes, summary: "", topics: [] }),
    );
    // No backend in Development Mode, so there is never a voice token.
    return { sessionId: id, conversationToken: null };
  }
  async endSession(sessionId: string, summary: string) {
    await this.edit((db) => {
      const s = db.sessions.find((x) => x.id === sessionId);
      if (s) Object.assign(s, { endedAt: now(), summary });
    });
  }
  async listSessions(childId: string) {
    return (await this.load()).sessions.filter((s) => s.childId === childId).slice(0, 30);
  }
  async addAlert(childId: string, category: ParentAlert["category"], summary: string) {
    await this.edit((db) => db.alerts.unshift({ id: uid(), childId, category, summary, createdAt: now(), acknowledged: false }));
  }
  async listAlerts() {
    return (await this.load()).alerts;
  }
  async acknowledgeAlert(id: string) {
    await this.edit((db) => {
      const a = db.alerts.find((x) => x.id === id);
      if (a) a.acknowledged = true;
    });
  }
  async setVerse(childId: string, reference: string, status: VerseProgress["status"]) {
    await this.edit((db) => {
      const v = db.verses.find((x) => x.childId === childId && x.reference === reference);
      if (v) Object.assign(v, { status: v.status === "memorized" ? "memorized" : status, updatedAt: now() });
      else db.verses.push({ childId, reference, status, updatedAt: now() });
    });
  }
  async listVerses(childId: string) {
    return (await this.load()).verses.filter((v) => v.childId === childId);
  }
  async listPrayerRequests() {
    return (await this.load()).prayers;
  }
  async addPrayerRequest(text: string) {
    await this.edit((db) => db.prayers.unshift({ id: uid(), text, answered: false, createdAt: now() }));
  }
  async removePrayerRequest(id: string) {
    await this.edit((db) => (db.prayers = db.prayers.filter((p) => p.id !== id)));
  }
  async deleteAllData() {
    await AsyncStorage.removeItem(KEY);
  }
}

/* ----------------------------- Cloud (Supabase) ----------------------------- */

const childFromRow = (r: any): ChildProfile => ({
  id: r.id,
  name: r.name,
  age: r.age,
  translation: r.translation,
  tradition: r.tradition,
  traditionNotes: r.tradition_notes ?? "",
  voiceId: r.voice_id,
  defaultMinutes: r.default_minutes,
  bedtime: r.bedtime,
  nudgeTime: r.nudge_time ?? null,
  nudgeMode: r.nudge_mode ?? "adventure",
  currentLessonId: r.current_lesson_id,
  createdAt: r.created_at,
});

function check<T>(res: { data: T; error: any } | { data: any; error: any }): T {
  if (res.error) throw new Error(res.error.message ?? "Something went wrong");
  return res.data;
}

class CloudStore implements Store {
  readonly kind = "cloud" as const;
  private db = () => supabase();
  private async userId() {
    const { data } = await this.db().auth.getUser();
    if (!data.user) throw new Error("Please sign in again.");
    return data.user.id;
  }
  async currentParentEmail() {
    const { data } = await this.db().auth.getSession();
    return data.session?.user.email ?? null;
  }
  async signIn(email: string, password: string) {
    check(await this.db().auth.signInWithPassword({ email, password }));
  }
  async signUp(email: string, password: string) {
    const data = check(await this.db().auth.signUp({ email, password }));
    return { needsEmailConfirm: !data.session };
  }
  async signOut() {
    await this.db().auth.signOut();
  }
  async hasConsent() {
    const id = await this.userId();
    const row = check(await this.db().from("parents").select("consent_given_at").eq("id", id).maybeSingle());
    return !!(row as any)?.consent_given_at;
  }
  async giveConsent() {
    const id = await this.userId();
    check(await this.db().from("parents").upsert({ id, consent_given_at: now(), consent_version: "2026-12" }));
  }
  async listChildren() {
    const rows = check(await this.db().from("children").select("*").order("created_at"));
    return (rows as any[]).map(childFromRow);
  }
  async saveChild(c: Omit<ChildProfile, "id" | "createdAt"> & { id?: string }) {
    const row = {
      ...(c.id ? { id: c.id } : {}),
      parent_id: await this.userId(),
      name: c.name,
      age: c.age,
      translation: c.translation,
      tradition: c.tradition,
      tradition_notes: c.traditionNotes.slice(0, 1000),
      voice_id: c.voiceId,
      default_minutes: c.defaultMinutes,
      bedtime: c.bedtime,
      nudge_time: c.nudgeTime,
      nudge_mode: c.nudgeMode,
      current_lesson_id: c.currentLessonId,
    };
    const saved = check(await this.db().from("children").upsert(row).select("*").single());
    return childFromRow(saved);
  }
  async deleteChild(id: string) {
    check(await this.db().from("children").delete().eq("id", id));
  }
  async getProgress(childId: string) {
    const rows = check(await this.db().from("lesson_progress").select("*").eq("child_id", childId));
    return (rows as any[]).map((r) => ({
      childId: r.child_id,
      lessonId: r.lesson_id,
      step: r.step,
      questionIndex: r.question_index,
      completed: r.completed,
      completedAt: r.completed_at,
      note: r.note,
      updatedAt: r.updated_at,
    }));
  }
  async saveProgress(childId: string, lessonId: string, step: LessonStep, questionIndex: number, note: string) {
    check(
      await this.db()
        .from("lesson_progress")
        .upsert({ child_id: childId, lesson_id: lessonId, step, question_index: questionIndex, note: note.slice(0, 500), updated_at: now() }),
    );
  }
  async completeLesson(childId: string, lessonId: string, summary: string) {
    check(
      await this.db()
        .from("lesson_progress")
        .upsert({ child_id: childId, lesson_id: lessonId, step: "done", completed: true, completed_at: now(), note: summary.slice(0, 500), updated_at: now() }),
    );
    const next = nextLesson(lessonId);
    if (next) {
      check(await this.db().from("children").update({ current_lesson_id: next.id }).eq("id", childId).eq("current_lesson_id", lessonId));
    }
    return next?.id ?? null;
  }
  async startSession(childId: string, mode: SessionMode, lessonId: string | null, minutes: number, wantVoice: boolean) {
    if (!wantVoice) {
      const row = check(
        await this.db().from("sessions").insert({ child_id: childId, mode, lesson_id: lessonId, planned_minutes: minutes }).select("id").single(),
      );
      return { sessionId: (row as any).id, conversationToken: null };
    }
    const { data, error } = await this.db().functions.invoke("start-conversation", {
      body: { childId, mode, lessonId, plannedMinutes: minutes },
    });
    if (error) {
      let msg = "The voice teacher could not start.";
      try {
        const body = await (error as any).context?.json?.();
        if (body?.error) msg = body.error;
      } catch {}
      throw new Error(msg);
    }
    return { sessionId: data.sessionId, conversationToken: data.conversationToken };
  }
  async endSession(sessionId: string, summary: string, providerConversationId: string | null) {
    check(
      await this.db()
        .from("sessions")
        .update({ ended_at: now(), summary: summary.slice(0, 1000), provider_conversation_id: providerConversationId })
        .eq("id", sessionId),
    );
  }
  async listSessions(childId: string) {
    const rows = check(await this.db().from("sessions").select("*").eq("child_id", childId).order("started_at", { ascending: false }).limit(30));
    return (rows as any[]).map((r) => ({
      id: r.id,
      childId: r.child_id,
      mode: r.mode,
      lessonId: r.lesson_id,
      startedAt: r.started_at,
      endedAt: r.ended_at,
      plannedMinutes: r.planned_minutes,
      summary: r.summary,
      topics: r.topics ?? [],
    }));
  }
  async addAlert(childId: string, category: ParentAlert["category"], summary: string) {
    check(await this.db().from("parent_alerts").insert({ child_id: childId, category, summary: summary.slice(0, 500) }));
  }
  async listAlerts() {
    const rows = check(await this.db().from("parent_alerts").select("*").order("created_at", { ascending: false }).limit(50));
    return (rows as any[]).map((r) => ({
      id: r.id,
      childId: r.child_id,
      category: r.category,
      summary: r.summary,
      createdAt: r.created_at,
      acknowledged: r.acknowledged,
    }));
  }
  async acknowledgeAlert(id: string) {
    check(await this.db().from("parent_alerts").update({ acknowledged: true }).eq("id", id));
  }
  async setVerse(childId: string, reference: string, status: VerseProgress["status"]) {
    const existing = check(
      await this.db().from("verse_progress").select("status").eq("child_id", childId).eq("reference", reference).maybeSingle(),
    ) as any;
    const finalStatus = existing?.status === "memorized" ? "memorized" : status;
    check(await this.db().from("verse_progress").upsert({ child_id: childId, reference, status: finalStatus, updated_at: now() }));
  }
  async listVerses(childId: string) {
    const rows = check(await this.db().from("verse_progress").select("*").eq("child_id", childId));
    return (rows as any[]).map((r) => ({ childId: r.child_id, reference: r.reference, status: r.status, updatedAt: r.updated_at }));
  }
  async listPrayerRequests() {
    const rows = check(await this.db().from("prayer_requests").select("*").order("created_at", { ascending: false }));
    return (rows as any[]).map((r) => ({ id: r.id, text: r.text, answered: r.answered, createdAt: r.created_at }));
  }
  async addPrayerRequest(text: string) {
    check(await this.db().from("prayer_requests").insert({ parent_id: await this.userId(), text: text.slice(0, 200) }));
  }
  async removePrayerRequest(id: string) {
    check(await this.db().from("prayer_requests").delete().eq("id", id));
  }
  async deleteAllData() {
    const { error } = await this.db().functions.invoke("delete-family-data", { body: {} });
    if (error) throw new Error("Could not delete data. Please try again.");
  }
}

export const store: Store = config.cloudEnabled ? new CloudStore() : new LocalStore();

export function currentLessonFor(child: ChildProfile) {
  return LESSONS.find((l) => l.id === child.currentLessonId) ?? LESSONS[0];
}
