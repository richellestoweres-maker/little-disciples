import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KidAvatar, MeadowScene, TileIcon } from "../components/Illustrations";
import { TabBar } from "../components/TabBar";
import { currentLessonFor, store } from "../data/store";
import { useApp } from "../state/AppState";
import { colors, radius } from "../theme";
import type { LessonProgress } from "../types";

type IconName = Parameters<typeof TileIcon>[0]["name"];

export default function Home() {
  const { activeChild, refresh } = useApp();
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [showVerse, setShowVerse] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
      if (activeChild) store.getProgress(activeChild.id).then(setProgress).catch(() => {});
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeChild?.id]),
  );

  if (!activeChild) return null;
  const lesson = currentLessonFor(activeChild);
  const inProgress = progress.some((p) => p.lessonId === lesson.id && !p.completed);
  const name = activeChild.name.trim();
  const go = (mode: string) => router.push({ pathname: "/talk", params: { mode } });

  return (
    <SafeAreaView edges={["left", "right"]} style={{ flex: 1, backgroundColor: colors.cream }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.hero}>
          <View style={StyleSheet.absoluteFill}>
            <MeadowScene height={320} />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.title}>Little Disciples</Text>
            <Text style={styles.tagline}>Little hearts. Big faith.</Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.greeting}>
            <KidAvatar size={66} age={activeChild.age} />
            <View style={{ flex: 1 }}>
              <Text style={styles.hi}>Hi{name ? `, ${name}` : ""}! 👋</Text>
              <Text style={styles.sub}>Ready to grow with God today?</Text>
            </View>
          </View>

          <View style={styles.grid}>
            <Tile icon="book" label={inProgress ? "Continue My Bible Adventure" : "My Bible Adventure"} onPress={() => go("adventure")} />
            <Tile icon="pray" label="Teach Me to Pray" onPress={() => router.push("/pray")} />
            <Tile icon="question" label="Ask About God" onPress={() => go("ask")} />
            <Tile icon="sprout" label="Growing With God" onPress={() => go("grow")} />
            <Tile icon="games" label="Bible Games" onPress={() => router.push("/games")} />
            <Tile icon="moon" label="Bedtime With Jesus" onPress={() => router.push({ pathname: "/talk", params: { mode: "bedtime" } })} />
            <Tile icon="mountain" label="My Faith Journey" wide onPress={() => router.push("/journey")} />
            <Tile icon="scroll" label="Verse of the Day" wide onPress={() => setShowVerse((v) => !v)} />
          </View>

          {showVerse ? (
            <View style={styles.verse}>
              <Text style={styles.verseText}>"{lesson.memoryVerse.text[activeChild.translation]}"</Text>
              <Text style={styles.verseRef}>{lesson.memoryVerse.reference}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <TabBar />
    </SafeAreaView>
  );
}

function Tile({ icon, label, onPress, wide }: { icon: IconName; label: string; onPress: () => void; wide?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, wide ? styles.tileWide : null, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
    >
      <TileIcon name={icon} size={wide ? 52 : 46} />
      <Text style={styles.tileLabel} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { height: 320, overflow: "hidden" },
  heroText: { position: "absolute", top: 40, left: 0, right: 0, alignItems: "center" },
  title: { fontFamily: "Georgia", fontSize: 40, fontWeight: "700", color: "#4A2F1E", letterSpacing: 0.5, textShadowColor: "rgba(255,248,227,0.9)", textShadowRadius: 8 },
  tagline: { fontSize: 18, color: "#5A4636", marginTop: 2, fontWeight: "600" },
  body: { paddingHorizontal: 16, marginTop: -54, maxWidth: 640, width: "100%", alignSelf: "center" },
  greeting: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFBF2",
    borderRadius: radius.lg,
    padding: 14,
    shadowColor: "#8a7a60",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  hi: { fontFamily: "Georgia", fontSize: 24, fontWeight: "700", color: colors.ink },
  sub: { fontSize: 16, color: colors.inkSoft, marginTop: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 16, rowGap: 12 },
  tile: {
    width: "31.5%",
    minHeight: 118,
    backgroundColor: "#FBF3E4",
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#EFE2C8",
    shadowColor: "#8a7a60",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  tileWide: { width: "48.5%", minHeight: 124 },
  tileLabel: { marginTop: 8, fontSize: 15, fontWeight: "700", color: colors.ink, textAlign: "center", lineHeight: 19 },
  verse: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 18, marginTop: 14, borderWidth: 1, borderColor: "#EFE2C8" },
  verseText: { fontFamily: "Georgia", fontSize: 19, lineHeight: 27, color: colors.ink },
  verseRef: { marginTop: 6, color: colors.sageDeep, fontWeight: "700" },
});
