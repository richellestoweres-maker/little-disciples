import { router } from "expo-router";
import { goBack } from "../nav";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArkScene, CharacterFace, MeadowScene, NightScene, PathScene, SeaScene, type CharacterKind } from "../components/Illustrations";
import { useApp } from "../state/AppState";
import { colors, radius } from "../theme";

type Q = { ask: string; answer: CharacterKind; choices: CharacterKind[]; scene: "sea" | "ark" | "night" | "path" | "meadow"; minAge?: number };

const NAMES: Record<CharacterKind, string> = {
  noah: "Noah", jonah: "Jonah", daniel: "Daniel", moses: "Moses", david: "David", joseph: "Joseph",
  mary: "Mary", esther: "Esther", peter: "Peter", abraham: "Abraham", miriam: "Miriam", paul: "Paul",
};

const QUESTIONS: Q[] = [
  { ask: "Who was swallowed by a big fish?", answer: "jonah", choices: ["jonah", "daniel", "noah"], scene: "sea" },
  { ask: "Who built a big boat called an ark?", answer: "noah", choices: ["moses", "noah", "david"], scene: "ark" },
  { ask: "Who was kept safe in a den of lions?", answer: "daniel", choices: ["daniel", "peter", "joseph"], scene: "night" },
  { ask: "Who got a colorful coat from his father?", answer: "joseph", choices: ["abraham", "joseph", "jonah"], scene: "meadow" },
  { ask: "Who beat the giant Goliath with a sling?", answer: "david", choices: ["david", "moses", "paul"], scene: "path" },
  { ask: "Who led God's people through the Red Sea?", answer: "moses", choices: ["noah", "peter", "moses"], scene: "sea" },
  { ask: "Who was Jesus' mother?", answer: "mary", choices: ["esther", "mary", "miriam"], scene: "night" },
  { ask: "Who walked on water toward Jesus?", answer: "peter", choices: ["peter", "jonah", "daniel"], scene: "sea" },
  { ask: "Who watched over baby Moses in the basket?", answer: "miriam", choices: ["mary", "miriam", "esther"], scene: "meadow" },
  { ask: "Who counted the stars when God made him a promise?", answer: "abraham", choices: ["abraham", "david", "noah"], scene: "night" },
  { ask: "Which brave queen helped save her people?", answer: "esther", choices: ["esther", "mary", "miriam"], scene: "path", minAge: 6 },
  { ask: "Who wrote many letters to churches in the New Testament?", answer: "paul", choices: ["peter", "paul", "moses"], scene: "path", minAge: 6 },
];

function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export default function Games() {
  const { activeChild } = useApp();
  const age = activeChild?.age ?? 6;
  const round = useMemo(() => shuffle(QUESTIONS.filter((q) => (q.minAge ?? 0) <= age)).slice(0, 5), [age]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<CharacterKind | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= round.length;
  const q = round[Math.min(i, round.length - 1)];

  const choose = (c: CharacterKind) => {
    if (picked) return;
    setPicked(c);
    if (c === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    setPicked(null);
    setI((n) => n + 1);
  };

  const Scene = q.scene === "sea" ? SeaScene : q.scene === "ark" ? ArkScene : q.scene === "night" ? NightScene : q.scene === "path" ? PathScene : MeadowScene;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#E8F1F6" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => goBack()} style={styles.back}>
            <Text style={{ fontSize: 22, color: colors.ink }}>‹</Text>
          </Pressable>
          <Text style={styles.h}>Bible Games</Text>
          <View style={{ width: 40 }} />
        </View>

        {done ? (
          <View style={styles.card}>
            <Text style={{ fontSize: 56, textAlign: "center" }}>🌟</Text>
            <Text style={styles.q}>You got {score} out of {round.length}!</Text>
            <Text style={styles.sub}>Great job learning about people in the Bible.</Text>
            <Pressable style={styles.btn} onPress={() => router.replace("/games")}>
              <Text style={styles.btnText}>Play again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.q}>{q.ask}</Text>
            </View>
            <View style={styles.choices}>
              {q.choices.map((c) => {
                const right = picked && c === q.answer;
                const wrong = picked === c && c !== q.answer;
                return (
                  <Pressable
                    key={c}
                    accessibilityRole="button"
                    accessibilityLabel={NAMES[c]}
                    onPress={() => choose(c)}
                    style={[styles.choice, right ? { borderColor: colors.sageDeep } : null, wrong ? { borderColor: colors.terracotta, opacity: 0.7 } : null]}
                  >
                    <CharacterFace kind={c} size={92} />
                    <Text style={styles.name}>{NAMES[c]}</Text>
                    {right ? <Text style={styles.badge}>✓</Text> : null}
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.dots}>
              {round.map((_, n) => (
                <View key={n} style={[styles.dot, n < i ? { backgroundColor: colors.sageDeep } : n === i ? { backgroundColor: colors.gold } : null]} />
              ))}
            </View>
            {picked ? (
              <View style={{ alignItems: "center" }}>
                <Text style={[styles.sub, { fontWeight: "700", color: picked === q.answer ? colors.sageDeep : colors.terracottaDeep }]}>
                  {picked === q.answer ? "That's right!" : `It was ${NAMES[q.answer]}!`}
                </Text>
                <Pressable style={styles.btn} onPress={next}>
                  <Text style={styles.btnText}>{i === round.length - 1 ? "See my score" : "Next"}</Text>
                </Pressable>
              </View>
            ) : null}
            <View style={styles.scene}>
              <Scene height={200} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  h: { fontFamily: "Georgia", fontSize: 26, fontWeight: "700", color: colors.ink },
  card: { backgroundColor: "#FFF9EC", borderRadius: radius.lg, padding: 20, marginBottom: 14, borderWidth: 1, borderColor: "#EFE2C8" },
  q: { fontFamily: "Georgia", fontSize: 24, fontWeight: "700", color: colors.ink, textAlign: "center", lineHeight: 31 },
  sub: { fontSize: 17, color: colors.inkSoft, textAlign: "center", marginTop: 6 },
  choices: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  choice: { flex: 1, alignItems: "center", backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 10, borderWidth: 3, borderColor: "transparent" },
  name: { marginTop: 6, fontSize: 17, fontWeight: "700", color: colors.ink },
  badge: { position: "absolute", top: 6, right: 8, fontSize: 18, color: colors.sageDeep, fontWeight: "800" },
  dots: { flexDirection: "row", justifyContent: "center", gap: 8, marginVertical: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#D6DEE4" },
  btn: { backgroundColor: colors.sageDeep, borderRadius: radius.pill, paddingHorizontal: 32, paddingVertical: 14, marginTop: 12, alignSelf: "center" },
  btnText: { color: colors.white, fontSize: 18, fontWeight: "700" },
  scene: { borderRadius: radius.lg, overflow: "hidden", marginTop: 16 },
});
