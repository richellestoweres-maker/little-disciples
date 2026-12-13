import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { BigButton, Card, Chip, Field, H1, P, Screen } from "../../components/ui";
import { TeacherPicker } from "../../components/TeacherPicker";
import { syncDailyNudge } from "../../notifications";
import { TEACHERS } from "../../session/teachers";
import { LESSONS } from "../../curriculum/lessons";
import { store } from "../../data/store";
import { useApp } from "../../state/AppState";
import { colors } from "../../theme";
import { AGE_GROUPS, ageGroupFor, displayName, MAX_AGE, MIN_AGE, TRADITIONS, TRANSLATIONS, type SessionMode, type Tradition, type Translation } from "../../types";

const NUDGE_TIMES = ["07:00", "07:30", "08:00", "15:30", "19:00", "19:30"];
const NUDGE_MODES: { id: SessionMode; label: string }[] = [
  { id: "adventure", label: "Bible Adventure" },
  { id: "pray", label: "Prayer" },
  { id: "ask", label: "Questions" },
  { id: "bedtime", label: "Bedtime" },
];
function labelTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export default function EditChild() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { children, refresh, setActiveChild, consent } = useApp();
  const firstRun = children.length === 0;
  const existing = children.find((c) => c.id === id);

  const [name, setName] = useState(existing?.name ?? "");
  const [age, setAge] = useState<number | null>(existing?.age ?? null);
  const [translation, setTranslation] = useState<Translation>(existing?.translation ?? "WEB");
  const [tradition, setTradition] = useState<Tradition>(existing?.tradition ?? "nondenominational");
  const [notes, setNotes] = useState(existing?.traditionNotes ?? "");
  const [minutes, setMinutes] = useState<number>(existing?.defaultMinutes ?? 10);
  const [voiceId, setVoiceId] = useState<string>(existing?.voiceId ?? TEACHERS[0].voiceId);
  const [bedtime, setBedtime] = useState(existing?.bedtime ?? "");
  const [nudgeTime, setNudgeTime] = useState<string | null>(existing?.nudgeTime ?? null);
  const [customTime, setCustomTime] = useState(existing?.nudgeTime && !NUDGE_TIMES.includes(existing.nudgeTime) ? existing.nudgeTime : "");
  const [nudgeMode, setNudgeMode] = useState<SessionMode>(existing?.nudgeMode ?? "adventure");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const save = async () => {
    setErr(null);
    setBusy(true);
    try {
      if (!consent) await store.giveConsent();
      const saved = await store.saveChild({
        id: existing?.id,
        name: name.trim(),
        age: age ?? MIN_AGE,
        translation,
        tradition,
        traditionNotes: notes.trim(),
        voiceId,
        defaultMinutes: minutes,
        bedtime: bedtime.trim() || null,
        nudgeTime,
        nudgeMode,
        currentLessonId: existing?.currentLessonId ?? LESSONS[0].id,
      });
      const allowed = await syncDailyNudge(saved).catch(() => true);
      if (!allowed) {
        setErr("Saved. To get the daily nudge, allow notifications for Little Disciples in your phone settings.");
        await refresh();
        return;
      }
      await refresh();
      if (!existing) await setActiveChild(saved.id);
      router.replace(firstRun ? "/home" : "/parent");
    } catch (e: any) {
      setErr(e?.message ?? "Could not save");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!existing) return;
    setBusy(true);
    await syncDailyNudge({ ...existing, nudgeTime: null }).catch(() => {});
    await store.deleteChild(existing.id);
    await refresh();
    router.replace("/parent");
  };

  return (
    <Screen>
      {firstRun ? null : (
        <BigButton label="Back" small color={colors.beige} textColor={colors.ink} onPress={() => (router.canGoBack() ? router.back() : router.replace("/parent"))} style={{ alignSelf: "flex-start" }} />
      )}
      {firstRun ? <Text style={{ fontSize: 44, marginTop: 12 }}>🕊️</Text> : null}
      <H1>{existing ? `Edit ${displayName(existing)}` : firstRun ? "Who's learning?" : "Add a child or teen"}</H1>
      <P style={{ marginBottom: 16 }}>Age helps the teacher explain things at the right level.</P>

      <Field label="First name or nickname (optional)" value={name} onChangeText={setName} maxLength={40} autoCapitalize="words" placeholder="The teacher will say friend if blank" />

      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 8 }}>Age (required)</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => i + MIN_AGE).map((a) => (
            <Chip key={a} label={String(a)} selected={age === a} onPress={() => setAge(a)} />
          ))}
        </View>
        {age ? <P>Group: {AGE_GROUPS[ageGroupFor(age)].label}, ages {AGE_GROUPS[ageGroupFor(age)].ages}</P> : null}
      </Card>

      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 10 }}>Pick a teacher</Text>
        <TeacherPicker value={voiceId} onChange={setVoiceId} />
      </Card>

      {firstRun ? null : (
        <>
      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 8 }}>Bible translation</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {TRANSLATIONS.map((t) => (
            <Chip key={t.id} label={t.label} selected={translation === t.id} onPress={() => setTranslation(t.id)} />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 8 }}>Church tradition</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {TRADITIONS.map((t) => (
            <Chip key={t.id} label={t.label} selected={tradition === t.id} onPress={() => setTradition(t.id)} />
          ))}
        </View>
        <Field label="Family notes for the teacher (optional)" value={notes} onChangeText={setNotes} multiline maxLength={1000} placeholder="Our dog Max died last spring. We tell him Max is with Jesus. Grandpa Joe is in heaven." style={{ minHeight: 100 }} />
      </Card>

      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 8 }}>Usual session length</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {[5, 10, 15, 20].map((m) => (
            <Chip key={m} label={`${m} min`} selected={minutes === m} onPress={() => setMinutes(m)} />
          ))}
        </View>
        <Field label="Bedtime (optional, like 19:30)" value={bedtime} onChangeText={setBedtime} maxLength={5} />
      </Card>

      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 4 }}>Daily nudge</Text>
        <P style={{ marginBottom: 8 }}>A reminder each day. Tap it to start.</P>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          <Chip label="Off" selected={!nudgeTime} onPress={() => { setNudgeTime(null); setCustomTime(""); }} />
          {NUDGE_TIMES.map((t) => (
            <Chip key={t} label={labelTime(t)} selected={nudgeTime === t && !customTime} onPress={() => { setCustomTime(""); setNudgeTime(t); }} />
          ))}
        </View>
        <Field
          label="Or another time (24 hour, like 07:45)"
          value={customTime}
          maxLength={5}
          keyboardType="numbers-and-punctuation"
          onChangeText={(t) => {
            setCustomTime(t);
            const m = /^(\d{1,2}):(\d{2})$/.exec(t);
            if (m && Number(m[1]) < 24 && Number(m[2]) < 60) setNudgeTime(`${m[1].padStart(2, "0")}:${m[2]}`);
          }}
        />
        {nudgeTime ? (
          <>
            <Text style={{ fontWeight: "600", color: colors.inkSoft, marginBottom: 6 }}>Start with</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {NUDGE_MODES.map((m) => (
                <Chip key={m.id} label={m.label} selected={nudgeMode === m.id} onPress={() => setNudgeMode(m.id)} />
              ))}
            </View>
          </>
        ) : null}
      </Card>

        </>
      )}

      {err ? <P color={colors.danger}>{err}</P> : null}
      <BigButton label={firstRun ? "Let's go" : "Save"} onPress={save} loading={busy} disabled={!age} />
      {!consent ? (
        <Text style={{ fontSize: 12, color: colors.inkSoft, textAlign: "center", marginBottom: 16 }}>
          By continuing, you confirm you're this child's parent or guardian and agree to our{" "}
          <Text style={{ textDecorationLine: "underline" }} onPress={() => router.push("/privacy")}>Privacy Policy</Text>.
        </Text>
      ) : null}
      {existing ? <BigButton label={`Remove ${displayName(existing)}`} small color={colors.danger} onPress={remove} /> : null}
    </Screen>
  );
}
