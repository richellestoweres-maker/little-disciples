import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { BigButton, Card, H1, P, Screen } from "../components/ui";
import { LESSONS } from "../curriculum/lessons";
import { currentLessonFor, store } from "../data/store";
import { useApp } from "../state/AppState";
import { colors, radius } from "../theme";
import type { LessonProgress } from "../types";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Home() {
  const { activeChild, refresh } = useApp();
  const [progress, setProgress] = useState<LessonProgress[]>([]);

  useFocusEffect(
    useCallback(() => {
      refresh();
      if (activeChild) store.getProgress(activeChild.id).then(setProgress).catch(() => {});
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeChild?.id]),
  );

  if (!activeChild) return null;
  const lesson = currentLessonFor(activeChild);
  const inProgress = progress.find((p) => p.lessonId === lesson.id && !p.completed);
  const done = progress.filter((p) => p.completed).length;
  const go = (mode: string, extra: Record<string, string> = {}) => router.push({ pathname: "/talk", params: { mode, ...extra } });

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View style={{ flex: 1 }}>
          <P>{greeting()},</P>
          <H1>{activeChild.name.trim() ? `${activeChild.name.trim()}!` : "friend!"}</H1>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Parent area" onPress={() => router.push("/parent")} style={{ padding: 12, borderRadius: radius.pill, backgroundColor: colors.white }}>
          <Text style={{ fontSize: 20 }}>🔒</Text>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Talk with my Bible teacher"
        onPress={() => go("adventure")}
        style={({ pressed }) => ({ alignItems: "center", marginVertical: 20, transform: [{ scale: pressed ? 0.96 : 1 }] })}
      >
        <View style={{ width: 150, height: 150, borderRadius: 75, backgroundColor: colors.sageDeep, alignItems: "center", justifyContent: "center", shadowColor: colors.sageDeep, shadowOpacity: 0.35, shadowRadius: 20, elevation: 6 }}>
          <Text style={{ fontSize: 64 }}>🎙️</Text>
        </View>
        <Text style={{ marginTop: 12, fontSize: 20, fontWeight: "700", color: colors.ink }}>Talk With My Bible Teacher</Text>
      </Pressable>

      <Card color={colors.goldSoft}>
        <Text style={{ color: colors.terracottaDeep, fontWeight: "700", marginBottom: 4 }}>
          {inProgress ? "Continue My Bible Adventure" : "Next Bible Adventure"}
        </Text>
        <Text style={{ fontFamily: "Georgia", fontSize: 22, fontWeight: "700", color: colors.ink }}>{lesson.title}</Text>
        <P>{lesson.references} · Story {lesson.order} of {LESSONS.length}</P>
        <BigButton label={inProgress ? "Keep going" : "Start the story"} emoji="📖" onPress={() => go("adventure")} style={{ marginTop: 12, marginBottom: 0 }} />
      </Card>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <Tile emoji="🙏" label="Teach Me to Pray" color={colors.sky} onPress={() => router.push("/pray")} />
        <Tile emoji="🧭" label="Explore the Bible" color={colors.goldSoft} onPress={() => router.push("/bible")} />
        <Tile emoji="❓" label="Ask About God and the Bible" color={colors.beige} onPress={() => go("ask")} />
        <Tile emoji="🌱" label="Growing With God" color={colors.sage} onPress={() => go("grow")} />
        <Tile emoji="🌙" label="Bedtime With Jesus" color={colors.night} dark onPress={() => go("bedtime")} />
        <Tile emoji="🗺️" label="My Faith Journey" color={colors.terracotta} dark onPress={() => router.push("/journey")} subtitle={`${done} stories done`} />
      </View>

      <Card style={{ marginTop: 12 }}>
        <Text style={{ color: colors.sageDeep, fontWeight: "700", marginBottom: 6 }}>Verse of the Day</Text>
        <Text style={{ fontFamily: "Georgia", fontSize: 19, lineHeight: 27, color: colors.ink }}>"{lesson.memoryVerse.text[activeChild.translation]}"</Text>
        <P style={{ marginTop: 6 }}>{lesson.memoryVerse.reference}</P>
      </Card>
    </Screen>
  );
}

function Tile({ emoji, label, color, onPress, dark, subtitle }: { emoji: string; label: string; color: string; onPress: () => void; dark?: boolean; subtitle?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({ width: "47.5%", minHeight: 120, borderRadius: radius.lg, backgroundColor: color, padding: 16, justifyContent: "space-between", opacity: pressed ? 0.85 : 1 })}
    >
      <Text style={{ fontSize: 34 }}>{emoji}</Text>
      <View>
        <Text style={{ fontSize: 17, fontWeight: "700", color: dark ? colors.white : colors.ink }}>{label}</Text>
        {subtitle ? <Text style={{ fontSize: 13, color: dark ? colors.cream : colors.inkSoft }}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}
