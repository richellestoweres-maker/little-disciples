import { router } from "expo-router";
import { goBack } from "../nav";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArkScene, CharacterFace, MeadowScene, NightScene, PathScene, SeaScene, TeacherAvatar } from "../components/Illustrations";
import { buildRound, type QuizQuestion } from "../games/quiz";
import { teacherFor } from "../session/teachers";
import { useApp } from "../state/AppState";
import { colors, radius } from "../theme";

export default function Games() {
  const { activeChild } = useApp();
  const [view, setView] = useState<"menu" | "quiz">("menu");
  const [roundKey, setRoundKey] = useState(0);
  if (!activeChild) return null;
  const teacher = teacherFor(activeChild.voiceId);
  const young = activeChild.age <= 6;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#E8F1F6" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => (view === "quiz" ? setView("menu") : goBack())} style={styles.back}>
            <Text style={{ fontSize: 22, color: colors.ink }}>‹</Text>
          </Pressable>
          <Text style={styles.h}>Bible Games</Text>
          <View style={{ width: 40 }} />
        </View>

        {view === "menu" ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Play with ${teacher.name}`}
              onPress={() => router.push({ pathname: "/talk", params: { mode: "games" } })}
              style={({ pressed }) => [styles.bigCard, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
            >
              <TeacherAvatar size={110} look={teacher.look} />
              <Text style={styles.cardTitle}>Play with {teacher.name}</Text>
              <Text style={styles.cardSub}>{teacher.name.split(" ")[1]} asks, you answer out loud. New questions every time!</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tap quiz"
              onPress={() => {
                setRoundKey((k) => k + 1);
                setView("quiz");
              }}
              style={({ pressed }) => [styles.smallCard, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
            >
              <Text style={{ fontSize: 34 }}>👆</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.smallTitle}>Tap Quiz</Text>
                <Text style={[styles.cardSub, { textAlign: "left" }]}>{young ? "Read it together with a grown up" : "Read and tap the answer"}</Text>
              </View>
            </Pressable>
            <View style={{ borderRadius: radius.lg, overflow: "hidden", marginTop: 16 }}>
              <SeaScene height={180} />
            </View>
          </>
        ) : (
          <Quiz key={roundKey} age={activeChild.age} translation={activeChild.translation} onAgain={() => setRoundKey((k) => k + 1)} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Quiz({ age, translation, onAgain }: { age: number; translation: "WEB" | "KJV"; onAgain: () => void }) {
  const round = useMemo(() => buildRound(age, translation, 6), [age, translation]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  if (i >= round.length) {
    return (
      <View style={styles.card}>
        <Text style={{ fontSize: 56, textAlign: "center" }}>🌟</Text>
        <Text style={styles.q}>You got {score} out of {round.length}!</Text>
        <Pressable style={styles.btn} onPress={onAgain}>
          <Text style={styles.btnText}>New questions</Text>
        </Pressable>
      </View>
    );
  }

  const q: QuizQuestion = round[i];
  const faces = q.choices.every((c) => c.kind);
  const Scene = q.scene === "sea" ? SeaScene : q.scene === "ark" ? ArkScene : q.scene === "night" ? NightScene : q.scene === "path" ? PathScene : MeadowScene;
  const choose = (n: number) => {
    if (picked !== null) return;
    setPicked(n);
    if (n === q.answer) setScore((s) => s + 1);
  };

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.q}>{q.ask}</Text>
      </View>
      <View style={faces ? styles.faceRow : styles.textCol}>
        {q.choices.map((c, n) => {
          const right = picked !== null && n === q.answer;
          const wrong = picked === n && n !== q.answer;
          const border = right ? colors.sageDeep : wrong ? colors.terracotta : "transparent";
          return faces ? (
            <Pressable key={c.label} accessibilityRole="button" accessibilityLabel={c.label} onPress={() => choose(n)} style={[styles.face, { borderColor: border }]}>
              <CharacterFace kind={c.kind!} size={92} />
              <Text style={styles.name}>{c.label}</Text>
            </Pressable>
          ) : (
            <Pressable key={c.label} accessibilityRole="button" accessibilityLabel={c.label} onPress={() => choose(n)} style={[styles.textChoice, { borderColor: border }]}>
              <Text style={styles.textChoiceLabel}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.dots}>
        {round.map((_, n) => (
          <View key={n} style={[styles.dot, n < i ? { backgroundColor: colors.sageDeep } : n === i ? { backgroundColor: colors.gold } : null]} />
        ))}
      </View>
      {picked !== null ? (
        <View style={{ alignItems: "center" }}>
          <Text style={[styles.cardSub, { fontWeight: "700", fontSize: 18, color: picked === q.answer ? colors.sageDeep : colors.terracottaDeep }]}>
            {picked === q.answer ? "That's right!" : q.fact ?? `It was ${q.choices[q.answer].label}!`}
          </Text>
          <Pressable
            style={styles.btn}
            onPress={() => {
              setPicked(null);
              setI((n) => n + 1);
            }}
          >
            <Text style={styles.btnText}>{i === round.length - 1 ? "See my score" : "Next"}</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={{ borderRadius: radius.lg, overflow: "hidden", marginTop: 16 }}>
        <Scene height={180} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  h: { fontFamily: "Georgia", fontSize: 26, fontWeight: "700", color: colors.ink },
  bigCard: { backgroundColor: "#FFF9EC", borderRadius: 26, padding: 20, alignItems: "center", borderWidth: 3, borderColor: colors.goldSoft },
  cardTitle: { fontFamily: "Georgia", fontSize: 24, fontWeight: "700", color: colors.ink, marginTop: 10 },
  cardSub: { fontSize: 16, color: colors.inkSoft, textAlign: "center", marginTop: 4, lineHeight: 22 },
  smallCard: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: colors.white, borderRadius: 22, padding: 16, marginTop: 14 },
  smallTitle: { fontSize: 19, fontWeight: "800", color: colors.ink },
  card: { backgroundColor: "#FFF9EC", borderRadius: radius.lg, padding: 20, marginBottom: 14, borderWidth: 1, borderColor: "#EFE2C8" },
  q: { fontFamily: "Georgia", fontSize: 22, fontWeight: "700", color: colors.ink, textAlign: "center", lineHeight: 30 },
  faceRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  face: { flex: 1, alignItems: "center", backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 10, borderWidth: 3 },
  name: { marginTop: 6, fontSize: 17, fontWeight: "700", color: colors.ink },
  textCol: { gap: 10 },
  textChoice: { backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: 16, paddingHorizontal: 14, borderWidth: 3 },
  textChoiceLabel: { fontSize: 18, fontWeight: "700", color: colors.ink, textAlign: "center" },
  dots: { flexDirection: "row", justifyContent: "center", gap: 8, marginVertical: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#D6DEE4" },
  btn: { backgroundColor: colors.sageDeep, borderRadius: radius.pill, paddingHorizontal: 32, paddingVertical: 14, marginTop: 12, alignSelf: "center" },
  btnText: { color: colors.white, fontSize: 18, fontWeight: "700" },
});
