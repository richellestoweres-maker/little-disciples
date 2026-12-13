import { router } from "expo-router";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { Banner, BigButton, Field, H1, P, Screen } from "../components/ui";
import { config } from "../config";
import { store } from "../data/store";
import { useApp } from "../state/AppState";
import { colors } from "../theme";

export default function SignIn() {
  const { refresh } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const submit = async () => {
    setMsg(null);
    setBusy(true);
    try {
      if (mode === "up") {
        const r = await store.signUp(email.trim(), password);
        if (r.needsEmailConfirm) {
          setMsg("Check your email to confirm your account, then sign in.");
          setMode("in");
          return;
        }
      } else {
        await store.signIn(email.trim(), password);
      }
      await refresh();
      router.replace("/");
    } catch (e: any) {
      setMsg(e?.message ?? "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const devContinue = async () => {
    await refresh();
    router.replace("/");
  };

  return (
    <Screen>
      <View style={{ alignItems: "center", marginTop: 32, marginBottom: 24 }}>
        <Text style={{ fontSize: 56 }}>🕊️</Text>
        <H1>Little Disciples</H1>
        <P>Little hearts. Big faith.</P>
      </View>

      {!config.cloudEnabled ? (
        <>
          <Banner tone="warn" text="Development Mode. Supabase is not connected, so there are no accounts and everything is saved on this device only. Live voice is off." />
          <BigButton label="Continue in Development Mode" onPress={devContinue} />
        </>
      ) : (
        <>
          <P style={{ marginBottom: 16 }}>Parents sign in here. Children never need an account.</P>
          <Field label="Parent email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete={mode === "up" ? "new-password" : "current-password"} />
          {msg ? <P color={colors.terracottaDeep} style={{ marginBottom: 12 }}>{msg}</P> : null}
          <BigButton label={mode === "in" ? "Sign in" : "Create parent account"} onPress={submit} loading={busy} disabled={!email || password.length < 8} />
          <BigButton
            label={mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
            small
            color={colors.beige}
            textColor={colors.ink}
            onPress={() => setMode(mode === "in" ? "up" : "in")}
          />
          <P style={{ fontSize: 13 }}>Passwords need at least 8 characters.</P>
        </>
      )}
    </Screen>
  );
}
