import { router } from "expo-router";
import { goBack } from "../nav";
import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { BigButton, Card, H1, H2, P, Screen } from "../components/ui";
import { PathScene } from "../components/Illustrations";
import { TabBar } from "../components/TabBar";
import { LESSONS } from "../curriculum/lessons";
import { MILESTONES } from "../curriculum/milestones";
import { store } from "../data/store";
import { useApp } from "../state/AppState";
import { colors, radius } from "../theme";
import type { LessonProgress, SessionLog, VerseProgress } from "../types";

export default function Journey() {
  const { activeChild } = useApp();
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [verses, setVerses] = useState<VerseProgress[]>([]);
  const [sessions, setSessions] = useState<SessionLog[]>([]);

  useEffect(() => {
    if (!activeChild) return;
    store.getProgress(activeChild.id).then(setProgress).catch(() => {});
    store.listVerses(activeChild.id).then(setVerses).catch(() => {});
    store.listSessions(activeChild.id).then(setSessions).catch(() => {});
  }, [activeChild]);

  if (!activeChild) return null;
  const doneIds = progress.filter((p) => p.completed).map((p) => p.lessonId);
  const stats = {
    lessonsDone: doneIds.length,
    doneIds,
    versesMemorized: verses.filter((v) => v.status === "memorized").length,
    prayerSessions: sessions.filter((s) => s.mode === "pray").length,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
    <Screen>
      <View style={{ borderRadius: radius.lg, overflow: "hidden", marginBottom: 12 }}>
        <PathScene height={170} />
      </View>
      <H1>My Faith Journey</H1>

      <H2>Badges</H2>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {MILESTONES.map((m) => {
          const got = m.earned(stats);
          return (
            <View key={m.id} accessible accessibilityLabel={`${m.title}${got ? ", earned" : ", not yet"}`} style={{ width: "31%", alignItems: "center", padding: 10, borderRadius: radius.md, backgroundColor: got ? colors.goldSoft : colors.creamDeep, opacity: got ? 1 : 0.55 }}>
              <Text style={{ fontSize: 30 }}>{m.emoji}</Text>
              <Text style={{ fontSize: 12, fontWeight: "700", textAlign: "center", color: colors.ink, marginTop: 4 }}>{m.title}</Text>
            </View>
          );
        })}
      </View>

      <H2>The path</H2>
      {LESSONS.map((l, idx) => {
        const done = doneIds.includes(l.id);
        const current = l.id === activeChild.currentLessonId;
        const showBook = idx === 0 || LESSONS[idx - 1].book !== l.book;
        return (
          <View key={l.id}>
            {showBook ? <Text style={{ fontFamily: "Georgia", fontSize: 18, fontWeight: "700", color: colors.terracottaDeep, marginTop: 12, marginBottom: 8 }}>{l.book}</Text> : null}
            <Card color={current ? colors.goldSoft : colors.white} style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: done ? colors.sageDeep : current ? colors.gold : colors.beige }}>
                <Text style={{ color: colors.white, fontWeight: "700" }}>{done ? "✓" : l.order}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "700", fontSize: 16, color: colors.ink }}>{l.title}</Text>
                <Text style={{ fontSize: 13, color: colors.inkSoft }}>{current ? "Up next" : l.references}</Text>
              </View>
            </Card>
          </View>
        );
      })}
      <P style={{ textAlign: "center", marginVertical: 16 }}>More of the Bible, all the way to Revelation, is coming soon.</P>
    </Screen>
    <TabBar />
    </View>
  );
}
