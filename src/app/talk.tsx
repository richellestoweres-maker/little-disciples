import { router, useLocalSearchParams } from "expo-router";
import { goBack } from "../nav";
import React, { useEffect, useMemo, useState } from "react";
import { Platform, Text, View } from "react-native";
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
import { colors, dayPalette, nightPalette } from "../theme";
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
      <Screen palette={palette} scroll={false}>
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

  // Setup: choose session length.
  const options = [5, 10, 15, 20];
  return (
    <Screen palette={palette}>
      <BigButton label="Back" small color={night ? colors.nightCard : colors.beige} textColor={fg} onPress={() => goBack()} style={{ alignSelf: "flex-start" }} />
      <Text style={{ fontSize: 48, marginTop: 8 }}>{night ? "🌙" : mode === "pray" ? "🙏" : mode === "ask" ? "❓" : mode === "grow" ? "🌱" : mode === "explore" ? "🧭" : "📖"}</Text>
      <H1 color={fg}>{MODE_TITLES[mode]}</H1>
      <P color={night ? colors.moonSoft : colors.inkSoft}>{title !== MODE_TITLES[mode] ? title : ""}</P>

      <Card color={palette.card} style={{ marginTop: 20 }}>
        <Text style={{ color: fg, fontWeight: "700", marginBottom: 12 }}>Who do you want to talk to?</Text>
        <TeacherPicker
          value={activeChild.voiceId}
          dark={night}
          onChange={async (voiceId) => {
            if (voiceId === activeChild.voiceId) return;
            await store.saveChild({ ...activeChild, voiceId }).catch(() => {});
            await refresh();
          }}
        />
      </Card>

      <Card color={palette.card}>
        <Text style={{ color: fg, fontWeight: "700", marginBottom: 12 }}>How long should we talk?</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {options.map((m) => (
            <Chip key={m} label={`${m} min`} selected={minutes === m && !custom} onPress={() => { setCustom(""); setMinutes(m); }} dark={night} />
          ))}
        </View>
        <Field
          label="Or a custom length (3 to 45 minutes)"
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
      </Card>

      {!voice.ok ? <P color={night ? colors.moonSoft : colors.terracottaDeep} style={{ marginBottom: 12 }}>{VOICE_UNAVAILABLE_TEXT[voice.reason]}</P> : null}

      <BigButton
        label={voice.ok ? "Start talking" : "Start read-aloud practice"}
        emoji={voice.ok ? "🎙️" : "📖"}
        onPress={() => setPhase("live")}
        disabled={!ctx}
        color={night ? colors.goldSoft : colors.sageDeep}
        textColor={night ? colors.night : colors.white}
      />
      <P color={night ? colors.moonSoft : colors.inkSoft} style={{ fontSize: 14 }}>
        A grown up should stay nearby. The teacher is an AI helper, not a real person.
      </P>
    </Screen>
  );
}
