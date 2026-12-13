import { router, useLocalSearchParams } from "expo-router";
import { goBack } from "../nav";
import React, { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArkScene, MeadowScene, NightScene, PathScene, SeaScene, SunsetScene } from "../components/Illustrations";
import { lessonById } from "../curriculum/lessons";
import { BigButton, Card, Chip, Field, H1, P, Screen } from "../components/ui";
import { config, voiceAvailability, VOICE_UNAVAILABLE_TEXT } from "../config";
import { BOOKS } from "../bible/bible";
import { prayerById } from "../curriculum/prayers";
import { store } from "../data/store";
import DevPractice from "../session/DevPractice";
import { buildSessionContext, firstMessageFor } from "../session/context";
import { teacherFor } from "../session/teachers";
import { TeacherPicker } from "../components/TeacherPicker";
import type { LiveTalkProps } from "../session/LiveTalk";
import { useApp } from "../state/AppState";
import { colors, dayPalette, nightPalette, radius } from "../theme";
import { displayName, type LessonProgress, type SessionMode, type VerseProgress } from "../types";

// Load the voice module only when it can actually run (never in Expo Go or on the web),
// because it contains native code.
const voice = voiceAvailability(Platform.OS);
const LiveTalk: React.ComponentType<LiveTalkProps> | null = voice.ok ? require("../session/LiveTalk").default : null;

const MODE_TITLES: Record<SessionMode, string> = {
  adventure: "Bible Adventure",
  pray: "Teach Me to Pray",
  ask: "Ask About God and the Bible",
  grow: "Growing With God",
  bedtime: "Bedtime With Jesus",
  explore: "Bible Explorer",
  games: "Bible Games",
};

export default function Talk() {
  const params = useLocalSearchParams<{ mode?: string; prayer?: string; autostart?: string; book?: string; chapter?: string }>();
  const mode = (Object.keys(MODE_TITLES).includes(params.mode ?? "") ? params.mode : "adventure") as SessionMode;
  const night = mode === "bedtime";
  const exploreBook = mode === "explore" ? BOOKS.find((b) => b.id === params.book) : undefined;
  const exploreChapter = Math.max(1, Number(params.chapter ?? 1) || 1);
  const passage = exploreBook ? { bookId: exploreBook.id, chapter: exploreChapter } : undefined;
  const passageTitle = exploreBook ? `${exploreBook.name} ${exploreChapter}` : undefined;
  const palette = night ? nightPalette : dayPalette;
  const { activeChild, refresh } = useApp();

  const [minutes, setMinutes] = useState<number>(activeChild?.defaultMinutes ?? 10);
  const [custom, setCustom] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [phase, setPhase] = useState<"setup" | "live" | "done">("setup");
  const [summary, setSummary] = useState("");
  const [progress, setProgress] = useState<LessonProgress[] | null>(null);
  const [verses, setVerses] = useState<VerseProgress[]>([]);
  const [requests, setRequests] = useState<string[]>([]);

  useEffect(() => {
    if (!activeChild) return;
    Promise.all([store.getProgress(activeChild.id), store.listVerses(activeChild.id), store.listPrayerRequests()])
      .then(([p, v, r]) => {
        setProgress(p);
        setVerses(v);
        setRequests(r.filter((x) => !x.answered).map((x) => x.text));
      })
      .catch(() => setProgress([]));
  }, [activeChild]);

  const ctx = useMemo(() => {
    if (!activeChild || !progress) return null;
    return buildSessionContext({ child: activeChild, mode, minutes, progress, verses, prayerTopicId: params.prayer, familyPrayerRequests: requests, passage });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChild, mode, minutes, progress, verses, params.prayer, requests, passage?.bookId, passage?.chapter]);

  // Opened from the daily nudge: skip the setup screen and start right away.
  useEffect(() => {
    if (params.autostart === "1" && ctx && phase === "setup") setPhase("live");
  }, [params.autostart, ctx, phase]);

  if (!activeChild) return null;

  const title =
    mode === "explore"
      ? passageTitle ?? MODE_TITLES.explore
      : mode === "pray" && params.prayer
        ? prayerById(params.prayer)?.title ?? MODE_TITLES.pray
        : mode === "adventure" || mode === "bedtime"
          ? ctx?.lessonTitle ?? MODE_TITLES[mode]
          : MODE_TITLES[mode];
  const resuming = !!progress?.some((p) => p.lessonId === activeChild.currentLessonId && !p.completed);
  const fg = night ? colors.moon : colors.ink;

  if (phase === "done") {
    return (
      <Screen palette={palette}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ fontSize: 64 }}>{night ? "🌙" : "🌟"}</Text>
          <H1 color={fg}>{night ? `Goodnight, ${displayName(activeChild)}` : `Great job, ${displayName(activeChild)}!`}</H1>
          <P color={night ? colors.moonSoft : colors.inkSoft} style={{ textAlign: "center", marginBottom: 24 }}>
            {night ? "Sleep well. God loves you." : "Thank you for learning about God today."}
          </P>
          <BigButton label="Back home" onPress={() => router.replace("/home")} color={night ? colors.goldSoft : colors.sageDeep} textColor={night ? colors.night : colors.white} style={{ alignSelf: "stretch" }} />
        </View>
      </Screen>
    );
  }

  if (phase === "live" && ctx) {
    const onFinished = (s: string) => {
      setSummary(s);
      setPhase("done");
    };
    return (
      <Screen palette={night ? palette : { ...palette, bg: "#ECE7F6" }} scroll={false}>
        {LiveTalk ? (
          <LiveTalk
            child={activeChild}
            mode={mode}
            minutes={minutes}
            lessonId={ctx.lessonId}
            title={title}
            firstMessage={firstMessageFor(mode, activeChild.name, ctx.lessonTitle, resuming, passageTitle, teacherFor(activeChild.voiceId).name)}
            dynamicVariables={ctx.dynamicVariables}
            night={night}
            onFinished={onFinished}
          />
        ) : (
          <DevPractice
            child={activeChild}
            mode={mode}
            minutes={minutes}
            prayerTopicId={params.prayer}
            passage={passage}
            reason={VOICE_UNAVAILABLE_TEXT[voice.ok ? "no_backend" : voice.reason]}
            night={night}
            onFinished={onFinished}
          />
        )}
      </Screen>
    );
  }

  // Setup: storybook header, teacher choice, session length, start.
  const options = [5, 10, 15, 20];
  const Scene = sceneFor(mode, activeChild.currentLessonId);
  const eyebrow = mode === "adventure" ? (resuming ? "Keep Going" : "Today's Story") : mode === "explore" ? "Let's Explore" : mode === "bedtime" ? "Tonight's Story" : null;
  const sub = mode === "adventure" || mode === "bedtime" ? lessonById(activeChild.currentLessonId)?.references : mode === "explore" ? undefined : MODE_SUBTITLES[mode];
  const cardBg = night ? colors.nightCard : "#FFF9EC";
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={{ flex: 1, backgroundColor: palette.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ height: 300, overflow: "hidden" }}>
          <Scene height={300} />
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => goBack()} style={[setupStyles.back, { backgroundColor: night ? "rgba(42,49,69,0.9)" : "rgba(255,253,249,0.9)" }]}>
            <Text style={{ fontSize: 24, color: fg, marginTop: -2 }}>‹</Text>
          </Pressable>
          <Text style={[setupStyles.screenTitle, { color: night ? colors.moon : colors.ink }]}>{MODE_TITLES[mode]}</Text>
        </View>

        <View style={setupStyles.body}>
          <View style={[setupStyles.storyCard, { backgroundColor: cardBg }]}>
            {eyebrow ? <Text style={[setupStyles.eyebrow, { color: night ? colors.moonSoft : colors.inkSoft }]}>{eyebrow}</Text> : null}
            <Text style={[setupStyles.storyTitle, { color: fg }]}>{title}</Text>
            {sub ? <Text style={[setupStyles.storySub, { color: night ? colors.moonSoft : colors.inkSoft }]}>{sub}</Text> : null}
          </View>

          {night ? (
            <View style={[setupStyles.panel, { backgroundColor: "rgba(42,49,69,0.7)" }]}>
              {["Talk about your day", "A Bible story", "A few questions", "A life lesson", "A bedtime prayer", "A peaceful goodnight"].map((t) => (
                <View key={t} style={setupStyles.checkRow}>
                  <View style={setupStyles.check}><Text style={{ color: colors.night, fontWeight: "800", fontSize: 13 }}>✓</Text></View>
                  <Text style={{ color: colors.moon, fontSize: 16 }}>{t}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <Text style={[setupStyles.label, { color: fg }]}>Who do you want to talk to?</Text>
          <TeacherPicker
            value={activeChild.voiceId}
            dark={night}
            onChange={async (voiceId) => {
              if (voiceId === activeChild.voiceId) return;
              await store.saveChild({ ...activeChild, voiceId }).catch(() => {});
              await refresh();
            }}
          />

          <Text style={[setupStyles.label, { color: fg }]}>How long?</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center" }}>
            {options.map((m) => (
              <Chip key={m} label={`${m} min`} selected={minutes === m && !showCustom} onPress={() => { setShowCustom(false); setCustom(""); setMinutes(m); }} dark={night} />
            ))}
            <Chip label="Custom" selected={showCustom} onPress={() => setShowCustom(true)} dark={night} />
          </View>
          {showCustom ? (
            <Field
              label="Minutes (3 to 45)"
              value={custom}
              keyboardType="number-pad"
              style={night ? { backgroundColor: colors.night, color: colors.moon, borderColor: colors.nightCard } : undefined}
              onChangeText={(t) => {
                const d = t.replace(/\D/g, "").slice(0, 2);
                setCustom(d);
                const n = Number(d);
                if (n >= 3 && n <= 45) setMinutes(n);
              }}
            />
          ) : null}

          {!voice.ok ? <P color={night ? colors.moonSoft : colors.terracottaDeep} style={{ marginTop: 12, textAlign: "center" }}>{VOICE_UNAVAILABLE_TEXT[voice.reason]}</P> : null}

          <Pressable
            accessibilityRole="button"
            disabled={!ctx}
            onPress={() => setPhase("live")}
            style={({ pressed }) => [setupStyles.start, { backgroundColor: night ? colors.goldSoft : "#5F8A4E", borderColor: night ? "#F8E7B8" : "#B9D3A4", opacity: ctx ? 1 : 0.5, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
          >
            <Text style={[setupStyles.startText, { color: night ? colors.night : colors.white }]}>
              {voice.ok ? (night ? "Start Bedtime Session" : "Let's Begin") : "Start read-aloud practice"}  ▶
            </Text>
          </Pressable>
          <Text style={{ color: night ? colors.moonSoft : colors.inkSoft, fontSize: 13, textAlign: "center", marginTop: 10 }}>
            A grown up should stay nearby. The teacher is an AI helper, not a real person.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const MODE_SUBTITLES: Partial<Record<SessionMode, string>> = {
  pray: "Let's talk with God together",
  ask: "Ask anything about God and the Bible",
  grow: "Learn to be more like Jesus",
  games: "I ask, you answer!",
};

function sceneFor(mode: SessionMode, lessonId: string) {
  if (mode === "bedtime") return NightScene;
  if (mode === "pray") return SunsetScene;
  if (mode === "grow" || mode === "explore") return PathScene;
  if (mode === "games") return SeaScene;
  if (mode === "adventure") {
    if (lessonId === "gen-04-noah") return ArkScene;
    if (lessonId === "exo-04-red-sea") return SeaScene;
    if (lessonId === "gen-10-jacob-ladder" || lessonId === "gen-06-abram-call") return NightScene;
    return MeadowScene;
  }
  return MeadowScene;
}

const setupStyles = StyleSheet.create({
  back: { position: "absolute", top: 44, left: 16, width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  screenTitle: { position: "absolute", top: 50, left: 70, right: 70, textAlign: "center", fontFamily: "Georgia", fontSize: 24, fontWeight: "700", textShadowColor: "rgba(255,255,255,0.6)", textShadowRadius: 6 },
  body: { paddingHorizontal: 18, marginTop: -60, maxWidth: 640, width: "100%", alignSelf: "center" },
  storyCard: { borderRadius: 24, paddingVertical: 18, paddingHorizontal: 16, alignItems: "center", borderWidth: 1, borderColor: "rgba(201,164,92,0.35)", shadowColor: "#8a7a60", shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  eyebrow: { fontSize: 16, fontWeight: "600" },
  storyTitle: { fontFamily: "Georgia", fontSize: 26, fontWeight: "700", textAlign: "center", marginTop: 2 },
  storySub: { fontSize: 16, marginTop: 4, textAlign: "center" },
  panel: { borderRadius: 20, padding: 16, marginTop: 14 },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
  check: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.goldSoft, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 17, fontWeight: "700", textAlign: "center", marginTop: 22, marginBottom: 10 },
  start: { marginTop: 22, borderRadius: radius.pill, paddingVertical: 18, alignItems: "center", borderWidth: 4 },
  startText: { fontSize: 22, fontWeight: "800" },
});
