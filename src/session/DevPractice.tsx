// Development Mode. Shown when live voice is not connected.
// This is NOT the AI teacher. A grown up reads the lesson aloud step by step.
// It exists so the lesson flow, progress saving and screens can be tested before voice is set up.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Banner, BigButton, Card, P } from "../components/ui";
import { BOOKS, getChapter } from "../bible/bible";
import { lessonById, questionsFor } from "../curriculum/lessons";
import { prayerById } from "../curriculum/prayers";
import { store } from "../data/store";
import { colors } from "../theme";
import { ageGroupFor, type ChildProfile, type SessionMode } from "../types";
import { useSessionTools } from "./useSessionTools";

type Step = { kind: "story" | "question" | "application" | "verse" | "prayer" | "info"; title: string; body: string; answer?: string };

export default function DevPractice({
  child,
  mode,
  minutes,
  prayerTopicId,
  passage,
  reason,
  night,
  onFinished,
}: {
  child: ChildProfile;
  mode: SessionMode;
  minutes: number;
  prayerTopicId?: string;
  passage?: { bookId: string; chapter: number };
  reason: string;
  night: boolean;
  onFinished: (summary: string) => void;
}) {
  const lesson = lessonById(child.currentLessonId) ?? lessonById("gen-01-creation")!;
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const tools = useSessionTools({ childId: child.id, sessionId });
  const startedRef = useRef(false);
  const [chapterText, setChapterText] = useState<string[] | null>(null);
  useEffect(() => {
    if (mode !== "explore" || !passage) return;
    getChapter(child.translation, passage.bookId, passage.chapter).then(setChapterText).catch(() => setChapterText([]));
  }, [mode, passage, child.translation]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    store
      .startSession(child.id, mode, mode === "adventure" || mode === "bedtime" ? lesson.id : null, minutes, false)
      .then((r) => setSessionId(r.sessionId))
      .catch(() => {});
  }, [child.id, lesson.id, minutes, mode]);

  const steps = useMemo<Step[]>(() => {
    if (mode === "pray") {
      const topic = prayerById(prayerTopicId ?? "bedtime") ?? prayerById("bedtime")!;
      return [
        { kind: "info", title: topic.title, body: "Read each phrase aloud and let your child repeat it before tapping Next." },
        ...topic.phrases.map((p) => ({ kind: "prayer" as const, title: "Repeat after me", body: p })),
        { kind: "info", title: "Your own words", body: topic.ownWordsPrompt },
      ];
    }
    if (mode === "explore") {
      const book = BOOKS.find((b) => b.id === passage?.bookId);
      if (!book || !chapterText) return [{ kind: "info", title: "Loading", body: "Getting the Bible text..." }];
      if (!chapterText.length) return [{ kind: "info", title: "Could not load", body: "The Bible text could not be loaded. Check your internet connection." }];
      const chunks: Step[] = [];
      for (let s = 0; s < chapterText.length; s += 4) {
        const part = chapterText.slice(s, s + 4).map((v, k) => (v ? `${s + k + 1}. ${v}` : "")).filter(Boolean).join("\n");
        chunks.push({ kind: "story", title: `${book.name} ${passage!.chapter}`, body: part });
      }
      return [{ kind: "info", title: "Read it together", body: "Read a few verses aloud, then talk about what they mean." }, ...chunks];
    }
    if (mode === "ask" || mode === "grow" || mode === "games") {
      return [{ kind: "info", title: "Needs live voice", body: "This mode needs live voice." }];
    }
    const group = ageGroupFor(child.age);
    return [
      ...(lesson.ageNote ? [{ kind: "info" as const, title: "Note for grown ups", body: lesson.ageNote }] : []),
      ...lesson.storyBeats.map((b, n) => ({ kind: "story" as const, title: `Story, part ${n + 1} of ${lesson.storyBeats.length}`, body: b })),
      ...questionsFor(lesson, group).map((q, n) => ({ kind: "question" as const, title: `Question ${n + 1}`, body: q.ask, answer: q.acceptable.join(", ") })),
      { kind: "application", title: "Life lesson", body: `${lesson.application}\n\nTakeaway: ${lesson.takeaway}` },
      { kind: "verse", title: `Memory verse, ${lesson.memoryVerse.reference}`, body: lesson.memoryVerse.text[child.translation] },
      ...lesson.prayer.map((p) => ({ kind: "prayer" as const, title: "Repeat after me", body: p })),
    ];
  }, [mode, prayerTopicId, child.age, child.translation, lesson, chapterText, passage]);

  const step = steps[i];
  const isLast = i >= steps.length - 1;
  const fg = night ? colors.moon : colors.ink;

  const next = async () => {
    setShowAnswer(false);
    const cur = steps[i];
    const upcoming = steps[i + 1];
    if (mode === "adventure" || mode === "bedtime") {
      if (cur.kind === "story" && upcoming?.kind !== "story") await tools.saveProgress({ lesson_id: lesson.id, step: "story" });
      if (cur.kind === "question" && upcoming?.kind !== "question") await tools.saveProgress({ lesson_id: lesson.id, step: "questions" });
      if (cur.kind === "application") await tools.saveProgress({ lesson_id: lesson.id, step: "application" });
    }
    if (!isLast) return setI(i + 1);
    let summary = `Practiced in Development Mode (${mode}).`;
    if (mode === "adventure" || mode === "bedtime") {
      await tools.completeLesson({ lesson_id: lesson.id, summary: `Read "${lesson.title}" together. ${lesson.takeaway}` });
      await tools.updateVerse({ reference: lesson.memoryVerse.reference, status: "learning" });
      summary = `Read "${lesson.title}" together in Development Mode.`;
    }
    if (sessionId) await store.endSession(sessionId, summary, null).catch(() => {});
    onFinished(summary);
  };

  return (
    <View style={{ flex: 1 }}>
      <Banner tone="warn" text={reason} />
      <P color={night ? colors.moonSoft : colors.inkSoft} style={{ marginBottom: 12 }}>
        Read-aloud practice. This is not the AI teacher. Step {i + 1} of {steps.length}.
      </P>
      <Card color={night ? colors.nightCard : colors.white} style={{ minHeight: 220 }}>
        <Text style={{ color: colors.terracotta, fontWeight: "700", marginBottom: 8 }}>{step.title}</Text>
        <Text style={{ color: fg, fontSize: step.kind === "prayer" ? 26 : mode === "explore" ? 18 : 20, lineHeight: step.kind === "prayer" ? 34 : 28, fontFamily: "Georgia" }}>{step.body}</Text>
        {step.answer ? (
          showAnswer ? (
            <P style={{ marginTop: 12 }} color={colors.sageDeep}>Good answers: {step.answer}</P>
          ) : (
            <BigButton label="Show good answers" small color={colors.sky} textColor={colors.ink} onPress={() => setShowAnswer(true)} style={{ marginTop: 16 }} />
          )
        ) : null}
      </Card>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <BigButton label="Back" small color={colors.beige} textColor={colors.ink} disabled={i === 0} onPress={() => setI(Math.max(0, i - 1))} style={{ flex: 1 }} />
        <BigButton label={isLast ? "Finish" : "Next"} small onPress={next} style={{ flex: 2 }} />
      </View>
    </View>
  );
}
