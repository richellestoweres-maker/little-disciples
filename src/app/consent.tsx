import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { BigButton, Card, Field, H1, H2, P, Screen } from "../components/ui";
import { store } from "../data/store";
import { useApp } from "../state/AppState";
import { setPin } from "../state/parentPin";
import { colors } from "../theme";

const POINTS = [
  "Your child will talk with an AI Bible teacher. It is a computer program, not a person, and it says so when asked.",
  "Voice is processed by ElevenLabs and an AI language model to hold the conversation. We turn off voice recording and keep provider transcripts for no more than 30 days.",
  "We save only your child's age, a first name if you choose to add one, and learning progress. No ads, ever.",
  "If your child says something that sounds unsafe, the teacher encourages them to tell a trusted grown up and may send you a private alert.",
  "Please stay nearby while your child uses the app. You can delete all of your family's data at any time from the parent dashboard.",
];

export default function Consent() {
  const { refresh } = useApp();
  const [agreed, setAgreed] = useState(false);
  const [pin, setPinText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const go = async () => {
    setErr(null);
    setBusy(true);
    try {
      await setPin(pin);
      await store.giveConsent();
      await refresh();
      router.replace("/");
    } catch (e: any) {
      setErr(e?.message ?? "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <H1>Before we begin</H1>
      <P>Please read this as the parent or guardian.</P>
      <Card style={{ marginTop: 16 }}>
        {POINTS.map((p) => (
          <View key={p} style={{ flexDirection: "row", marginBottom: 12, gap: 10 }}>
            <Text style={{ color: colors.sageDeep, fontSize: 18 }}>•</Text>
            <P style={{ flex: 1 }}>{p}</P>
          </View>
        ))}
      </Card>

      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} onPress={() => setAgreed(!agreed)} style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <View style={{ width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: colors.sageDeep, backgroundColor: agreed ? colors.sageDeep : "transparent", alignItems: "center", justifyContent: "center" }}>
          {agreed ? <Text style={{ color: colors.white, fontWeight: "700" }}>✓</Text> : null}
        </View>
        <P style={{ flex: 1 }} color={colors.ink}>I am the parent or legal guardian, and I agree to my child using Little Disciples.</P>
      </Pressable>

      <H2>Create a parent PIN</H2>
      <P style={{ marginBottom: 12 }}>This keeps the parent dashboard just for grown ups.</P>
      <Field label="4 digit PIN" value={pin} onChangeText={(t) => setPinText(t.replace(/\D/g, "").slice(0, 4))} keyboardType="number-pad" secureTextEntry maxLength={4} />
      {err ? <P color={colors.danger}>{err}</P> : null}
      <BigButton label="Agree and continue" onPress={go} disabled={!agreed || pin.length !== 4} loading={busy} />
    </Screen>
  );
}
