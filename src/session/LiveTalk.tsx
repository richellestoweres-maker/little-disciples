// The live voice conversation, powered by ElevenLabs Agents over WebRTC.
// IMPORTANT: this file loads native audio modules. It is only ever loaded with require()
// when voice is available (a development or store build, never Expo Go or web).
import {
  ConversationProvider,
  useConversation,
  useConversationClientTool,
} from "@elevenlabs/react-native";
import { useKeepAwake } from "expo-keep-awake";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing, PermissionsAndroid, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BigButton, Card, P } from "../components/ui";
import { TeacherAvatar } from "../components/Illustrations";
import { type OrbState } from "../components/VoiceOrb";
import { store } from "../data/store";
import { colors, radius, space } from "../theme";
import type { ChildProfile, SessionMode } from "../types";
import { readPassage } from "../bible/bible";
import { teacherFor } from "./teachers";
import { useSessionTools } from "./useSessionTools";

export type LiveTalkProps = {
  child: ChildProfile;
  mode: SessionMode;
  minutes: number;
  lessonId: string | null;
  title: string;
  firstMessage: string;
  dynamicVariables: Record<string, string | number>;
  night: boolean;
  onFinished: (summary: string) => void;
};

export default function LiveTalk(props: LiveTalkProps) {
  return (
    <ConversationProvider>
      <LiveTalkInner {...props} />
    </ConversationProvider>
  );
}

type Line = { id: number; who: "teacher" | "child"; text: string };

function fmt(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function LiveTalkInner({ child, mode, minutes, lessonId, title, firstMessage, dynamicVariables, night, onFinished }: LiveTalkProps) {
  useKeepAwake();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [paused, setPaused] = useState(false);
  const [remaining, setRemaining] = useState(minutes * 60);
  const [showCaptions, setShowCaptions] = useState(false);
  const [showParent, setShowParent] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const lineId = useRef(0);
  const remainingRef = useRef(remaining);
  remainingRef.current = remaining;
  const sentMarks = useRef<Set<string>>(new Set());
  const pendingEnd = useRef<string | null>(null);
  const finished = useRef(false);

  const tools = useSessionTools({ childId: child.id, sessionId });

  const conversation = useConversation({
    onMessage: (m) => {
      const who = (m as any).role === "user" || m.source === "user" ? "child" : "teacher";
      setLines((prev) => [...prev.slice(-40), { id: lineId.current++, who, text: m.message }]);
    },
    onError: (msg) => setError(typeof msg === "string" ? msg : "Connection problem"),
  });
  const { status, isSpeaking, startSession, endSession, sendContextualUpdate, sendUserMessage, setMuted, setVolume, getId } = conversation;
  const connected = status === "connected";

  // ---------- Who is talking (smoothed so nothing flickers) ----------
  // The teacher counts as talking until she has been quiet for a moment, so short gaps between her sentences don't blink.
  const [teacherTalking, setTeacherTalking] = useState(false);
  useEffect(() => {
    if (isSpeaking) {
      setTeacherTalking(true);
      return;
    }
    const t = setTimeout(() => setTeacherTalking(false), 900);
    return () => clearTimeout(t);
  }, [isSpeaking]);
  // The child counts as talking when the mic hears a voice, and stays lit briefly after.
  const [kidTalking, setKidTalking] = useState(false);
  const lastHeard = useRef(0);
  useEffect(() => {
    if (!connected) {
      setKidTalking(false);
      return;
    }
    const t = setInterval(() => {
      let vol = 0;
      try {
        vol = (conversation as any).getInputVolume?.() ?? 0;
      } catch {
        vol = 0;
      }
      const now = Date.now();
      if (vol > 0.06) lastHeard.current = now;
      const on = now - lastHeard.current < 700;
      setKidTalking((prev) => (prev === on ? prev : on));
    }, 120);
    return () => clearInterval(t);
  }, [connected, conversation]);

  // ---------- Client tools the agent can call ----------
  useConversationClientTool("save_progress", (p: any) => tools.saveProgress(p));
  useConversationClientTool("complete_lesson", (p: any) => tools.completeLesson(p));
  useConversationClientTool("update_verse", (p: any) => tools.updateVerse(p));
  useConversationClientTool("flag_for_parent", (p: any) => tools.flagForParent(p));
  useConversationClientTool("read_bible", (p: any) => readPassage(child.translation, p ?? {}));
  useConversationClientTool("get_time_remaining", () => {
    const sec = Math.round(remainingRef.current);
    return `${sec} seconds remain (${Math.floor(sec / 60)} minutes and ${sec % 60} seconds).${sec > 120 ? " Keep teaching." : " Begin a calm closing now."}`;
  });
  useConversationClientTool("end_session", (p: any) => {
    const isTimeUp = remainingRef.current <= 30;
    if (p?.reason === "time_up" && !isTimeUp) {
      return `Do not end yet. ${Math.round(remainingRef.current)} seconds remain. Keep teaching until the app says time is up.`;
    }
    if (p?.summary) tools.summaries.current.push(String(p.summary));
    pendingEnd.current = String(p?.reason ?? "child_done");
    return "Ending after your goodbye.";
  });

  // ---------- Finish ----------
  const finish = useCallback(async () => {
    if (finished.current) return;
    finished.current = true;
    const providerId = (() => {
      try {
        return getId() ?? null;
      } catch {
        return null;
      }
    })();
    try {
      await endSession();
    } catch {}
    const summary = tools.summaries.current.join(" ") || `${title}: ${minutes} minute ${mode} session.`;
    if (sessionId) await store.endSession(sessionId, summary, providerId).catch(() => {});
    onFinished(summary);
  }, [endSession, getId, mode, minutes, onFinished, sessionId, title, tools.summaries]);

  // End after the teacher finishes speaking the goodbye.
  useEffect(() => {
    if (!pendingEnd.current || isSpeaking) return;
    const t = setTimeout(finish, 900);
    return () => clearTimeout(t);
  }, [isSpeaking, finish]);
  useEffect(() => {
    if (!pendingEnd.current) return;
    const t = setTimeout(finish, 10000); // safety net
    return () => clearTimeout(t);
  });

  // If the connection drops on its own, wrap up.
  const wasConnected = useRef(false);
  useEffect(() => {
    if (connected) wasConnected.current = true;
    if (wasConnected.current && status === "disconnected" && !finished.current) finish();
  }, [connected, status, finish]);

  // ---------- Timer ----------
  useEffect(() => {
    if (!connected || paused) return;
    const t = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [connected, paused]);

  useEffect(() => {
    if (!connected) return;
    const mark = (key: string, text: string) => {
      if (sentMarks.current.has(key)) return;
      sentMarks.current.add(key);
      sendContextualUpdate(text);
    };
    const total = minutes * 60;
    if (remaining <= total / 2 && total >= 360) mark("half", `[APP] About half the session time remains (${fmt(remaining)}). Keep a steady pace.`);
    if (remaining <= 120 && remaining > 0) mark("two", "[APP] About two minutes remain. Start a calm closing: takeaway, prayer, and goodbye.");
    if (remaining <= 0) {
      mark("zero", "[APP] Time is up. Finish your sentence, say a short warm goodbye, then call end_session.");
      const t = setTimeout(finish, 45000); // if the teacher does not wrap up, end anyway
      return () => clearTimeout(t);
    }
  }, [remaining, connected, minutes, sendContextualUpdate, finish]);

  // ---------- Start ----------
  const start = useCallback(async () => {
    setError(null);
    setStarting(true);
    try {
      if (Platform.OS === "android") {
        const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
        if (res !== PermissionsAndroid.RESULTS.GRANTED) throw new Error("Please allow the microphone so your child can talk with the teacher.");
      }
      const { sessionId: sid, conversationToken } = await store.startSession(child.id, mode, lessonId, minutes, true);
      if (!conversationToken) throw new Error("The voice teacher is not connected.");
      setSessionId(sid);
      await startSession({
        conversationToken,
        userId: child.id,
        dynamicVariables,
        overrides: {
          agent: { firstMessage },
          tts: { voiceId: teacherFor(child.voiceId).voiceId },
          conversation: { maxDurationSeconds: minutes * 60 + 300 },
        },
      });
    } catch (e: any) {
      setError(e?.message ?? "Could not start");
    } finally {
      setStarting(false);
    }
  }, [child.id, child.voiceId, dynamicVariables, firstMessage, lessonId, minutes, mode, startSession]);

  useEffect(() => {
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Controls ----------
  const togglePause = () => {
    if (!connected) return;
    if (!paused) {
      setMuted(true);
      setVolume({ volume: 0 });
      sendContextualUpdate("[APP] The family paused the session. Stop and wait silently until they resume.");
      setPaused(true);
    } else {
      setMuted(false);
      setVolume({ volume: 1 });
      setPaused(false);
      sendUserMessage("We're back! Can you remind me where we were?");
    }
  };
  const repeat = () => connected && !paused && sendUserMessage("Can you say that again, please?");
  const addTime = (min: number) => {
    setRemaining((r) => r + min * 60);
    sentMarks.current.delete("two");
    sentMarks.current.delete("zero");
    if (connected) sendContextualUpdate(`[APP] The parent added ${min} more minutes. Keep teaching. Do not end the session.`);
  };

  const orb: OrbState = paused ? "paused" : !connected ? (starting || status === "connecting" ? "connecting" : "idle") : teacherTalking ? "speaking" : "listening";
  const micLit = orb === "listening" && kidTalking;
  const fg = night ? colors.moon : colors.ink;
  const soft = night ? colors.moonSoft : colors.inkSoft;
  const teacher = teacherFor(child.voiceId);
  const lastTeacherLine = [...lines].reverse().find((l) => l.who === "teacher")?.text;
  const statusText = paused ? "Paused" : orb === "connecting" ? "Connecting" : orb === "idle" ? "Ready" : "Live Conversation";

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.top}>
        <View style={[styles.pill, { backgroundColor: night ? colors.nightCard : "rgba(95,122,91,0.9)" }]}>
          <View style={[styles.dot, { backgroundColor: connected && !paused ? "#7CE38B" : colors.goldSoft }]} />
          <Text style={styles.pillText}>{statusText}</Text>
        </View>
        <Text style={{ color: remaining <= 120 ? colors.terracottaDeep : fg, fontWeight: "800", fontSize: 18 }} accessibilityLabel={`${fmt(remaining)} remaining`}>
          {fmt(remaining)}
        </Text>
      </View>
      <Text style={[styles.title, { color: fg }]} numberOfLines={1}>{title}</Text>

      <View style={{ alignItems: "center", marginTop: 8 }}>
        <TeacherHalo speaking={orb === "speaking"} night={night}>
          <TeacherAvatar size={190} look={teacher.look} />
        </TeacherHalo>
        <Waveform active={orb === "speaking" || orb === "listening"} speaking={orb === "speaking"} night={night} />
      </View>

      {error ? (
        <Card color={night ? colors.nightCard : colors.white}>
          <P color={colors.danger}>{error}</P>
          <BigButton label="Try again" onPress={start} small color={colors.terracotta} />
        </Card>
      ) : null}

      <ScrollView style={{ flex: 1, marginTop: 10 }} contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 8 }}>
        {showCaptions ? (
          lines.slice(-8).map((l) => (
            <Text key={l.id} style={{ color: l.who === "teacher" ? fg : soft, marginBottom: 6, fontSize: 17, textAlign: "center" }}>
              {l.who === "teacher" ? "" : `${child.name.trim() || "Me"}: `}
              {l.text}
            </Text>
          ))
        ) : lastTeacherLine ? (
          <Text style={[styles.caption, { color: fg }]}>{lastTeacherLine}</Text>
        ) : null}
      </ScrollView>

      <View style={styles.controls}>
        <RoundBtn label="Repeat" icon="↺" onPress={repeat} night={night} />
        <RoundBtn label={paused ? "Resume" : "Pause"} icon={paused ? "▶" : "❚❚"} onPress={togglePause} night={night} active={paused} />
        {/* The microphone only shows that the teacher is listening. Tapping it never pauses. */}
        <View
          accessible
          accessibilityLabel={micLit ? "You are talking" : "Microphone"}
          style={[
            styles.bigMic,
            micLit
              ? { backgroundColor: colors.gold, borderColor: "#FFF3C4", shadowOpacity: 0.9, shadowRadius: 26, transform: [{ scale: 1.08 }] }
              : { backgroundColor: "#CFC3A6", borderColor: "#EDE4CF", shadowOpacity: 0, elevation: 0 },
            { opacity: paused ? 0.5 : 1 },
          ]}
        >
          <Text style={{ fontSize: 34, color: colors.white }}>🎙️</Text>
        </View>
        <RoundBtn label="End" icon="■" onPress={finish} night={night} danger />
      </View>
      <Text style={{ textAlign: "center", color: soft, fontWeight: "700", marginBottom: 6 }}>
        {paused ? "Paused. Tap Resume to keep going." : " "}
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 18, marginBottom: 6 }}>
        <Pressable onPress={() => setShowCaptions((v) => !v)}><Text style={{ color: soft, fontWeight: "600" }}>{showCaptions ? "Hide words" : "Show all words"}</Text></Pressable>
        <Pressable onPress={() => setShowParent((v) => !v)}><Text style={{ color: soft, fontWeight: "600" }}>Parent controls</Text></Pressable>
      </View>

      {showParent ? (
        <Card color={night ? colors.nightCard : colors.creamDeep}>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <BigButton label="+2 minutes" small onPress={() => addTime(2)} color={colors.sageDeep} />
            <BigButton label="+5 minutes" small onPress={() => addTime(5)} color={colors.sageDeep} />
            <BigButton
              label="Wrap up now"
              small
              color={colors.terracotta}
              onPress={() => {
                setRemaining((r) => Math.min(r, 60));
                if (connected) sendContextualUpdate("[APP] The parent asked to wrap up now. Say a short prayer or goodbye, then call end_session.");
              }}
            />
          </View>
        </Card>
      ) : null}
    </View>
  );
}

function TeacherHalo({ children, speaking, night }: { children: React.ReactNode; speaking: boolean; night: boolean }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    pulse.setValue(0);
    if (!speaking) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [speaking, pulse]);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  return (
    <View style={{ alignItems: "center", justifyContent: "center", width: 240, height: 240 }}>
      <Animated.View style={{ position: "absolute", width: 236, height: 236, borderRadius: 118, backgroundColor: speaking ? "rgba(232,182,74,0.35)" : "transparent", transform: [{ scale }] }} />
      <View
        style={{
          width: 206,
          height: 206,
          borderRadius: 103,
          borderWidth: speaking ? 8 : 5,
          borderColor: speaking ? colors.gold : night ? "rgba(233,223,200,0.35)" : "#EDE4CF",
          shadowColor: colors.gold,
          shadowOpacity: speaking ? 0.9 : 0,
          shadowRadius: 22,
          elevation: speaking ? 10 : 0,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.white,
        }}
      >
        {children}
      </View>
    </View>
  );
}

function Waveform({ active, speaking, night }: { active: boolean; speaking: boolean; night: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setTick((n) => n + 1), 140);
    return () => clearInterval(t);
  }, [active]);
  const bars = 23;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", height: 40, gap: 3, marginTop: 6 }}>
      {Array.from({ length: bars }, (_, i) => {
        const mid = 1 - Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
        const wobble = active ? (Math.sin(tick * 0.9 + i * 1.7) + 1) / 2 : 0.1;
        const h = 4 + (speaking ? 30 : 10) * mid * wobble;
        return <View key={i} style={{ width: 4, height: h, borderRadius: 2, backgroundColor: night ? colors.goldSoft : "#9B86D6", opacity: 0.85 }} />;
      })}
    </View>
  );
}

function RoundBtn({ label, icon, onPress, night, danger, active }: { label: string; icon: string; onPress: () => void; night?: boolean; danger?: boolean; active?: boolean }) {
  const bg = danger ? colors.terracotta : active ? colors.sageDeep : night ? colors.nightCard : colors.white;
  const fg = danger || active ? colors.white : night ? colors.moon : colors.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.roundWrap}>
      <View style={[styles.round, { backgroundColor: bg }]}>
        <Text style={{ color: fg, fontSize: 20, fontWeight: "700" }}>{icon}</Text>
      </View>
      <Text style={{ color: night ? colors.moonSoft : colors.inkSoft, fontSize: 12, marginTop: 4 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pill: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
  dot: { width: 10, height: 10, borderRadius: 5 },
  pillText: { color: colors.white, fontWeight: "700", fontSize: 15 },
  title: { fontFamily: "Georgia", fontSize: 20, fontWeight: "700", textAlign: "center", marginTop: 10 },
  caption: { fontFamily: "Georgia", fontSize: 21, lineHeight: 29, textAlign: "center" },
  controls: { flexDirection: "row", justifyContent: "space-around", alignItems: "center", marginVertical: 10 },
  bigMic: { width: 92, height: 92, borderRadius: 46, alignItems: "center", justifyContent: "center", borderWidth: 6, borderColor: "#F8E7B8", shadowColor: colors.gold, shadowOpacity: 0.6, shadowRadius: 18, elevation: 8 },
  roundWrap: { alignItems: "center", minWidth: 64 },
  round: { width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center" },
});
