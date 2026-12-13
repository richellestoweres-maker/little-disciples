import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { BigButton, Card, Chip, Field, H1, P, Screen } from "../../components/ui";
import { LESSONS } from "../../curriculum/lessons";
import { store } from "../../data/store";
import { useApp } from "../../state/AppState";
import { colors } from "../../theme";
import { AGE_GROUPS, ageGroupFor, TRADITIONS, TRANSLATIONS, type Tradition, type Translation } from "../../types";

export default function EditChild() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { children, refresh, setActiveChild } = useApp();
  const existing = children.find((c) => c.id === id);

  const [name, setName] = useState(existing?.name ?? "");
  const [age, setAge] = useState<number>(existing?.age ?? 5);
  const [translation, setTranslation] = useState<Translation>(existing?.translation ?? "WEB");
  const [tradition, setTradition] = useState<Tradition>(existing?.tradition ?? "nondenominational");
  const [notes, setNotes] = useState(existing?.traditionNotes ?? "");
  const [minutes, setMinutes] = useState<number>(existing?.defaultMinutes ?? 10);
  const [voiceId, setVoiceId] = useState(existing?.voiceId ?? "");
  const [bedtime, setBedtime] = useState(existing?.bedtime ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const save = async () => {
    setErr(null);
    setBusy(true);
    try {
      const saved = await store.saveChild({
        id: existing?.id,
        name: name.trim(),
        age,
        translation,
        tradition,
        traditionNotes: notes.trim(),
        voiceId: voiceId.trim() || null,
        defaultMinutes: minutes,
        bedtime: bedtime.trim() || null,
        currentLessonId: existing?.currentLessonId ?? LESSONS[0].id,
      });
      await refresh();
      if (!existing) await setActiveChild(saved.id);
      router.replace("/parent");
    } catch (e: any) {
      setErr(e?.message ?? "Could not save");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!existing) return;
    setBusy(true);
    await store.deleteChild(existing.id);
    await refresh();
    router.replace("/parent");
  };

  return (
    <Screen>
      <BigButton label="Back" small color={colors.beige} textColor={colors.ink} onPress={() => (router.canGoBack() ? router.back() : router.replace("/parent"))} style={{ alignSelf: "flex-start" }} />
      <H1>{existing ? `Edit ${existing.name}` : "Add a child"}</H1>
      <P style={{ marginBottom: 16 }}>First name only, please.</P>

      <Field label="First name" value={name} onChangeText={setName} maxLength={40} autoCapitalize="words" />

      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 8 }}>Age</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {Array.from({ length: 10 }, (_, i) => i + 3).map((a) => (
            <Chip key={a} label={String(a)} selected={age === a} onPress={() => setAge(a)} />
          ))}
        </View>
        <P>Group: {AGE_GROUPS[ageGroupFor(age)].label}</P>
      </Card>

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
        <Field label="Notes for the teacher (optional)" value={notes} onChangeText={setNotes} multiline maxLength={500} placeholder="We believe in believer's baptism. Please call God 'Heavenly Father'." style={{ minHeight: 80 }} />
      </Card>

      <Card>
        <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 8 }}>Usual session length</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {[5, 10, 15, 20].map((m) => (
            <Chip key={m} label={`${m} min`} selected={minutes === m} onPress={() => setMinutes(m)} />
          ))}
        </View>
        <Field label="Bedtime (optional, like 19:30)" value={bedtime} onChangeText={setBedtime} maxLength={5} />
        <Field label="ElevenLabs voice ID (optional)" value={voiceId} onChangeText={setVoiceId} autoCapitalize="none" placeholder="Leave blank for the default teacher voice" />
      </Card>

      {err ? <P color={colors.danger}>{err}</P> : null}
      <BigButton label="Save" onPress={save} loading={busy} disabled={!name.trim()} />
      {existing ? <BigButton label={`Remove ${existing.name}`} small color={colors.danger} onPress={remove} /> : null}
    </Screen>
  );
}
