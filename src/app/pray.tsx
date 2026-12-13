import { router } from "expo-router";
import { goBack } from "../nav";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SunsetScene } from "../components/Illustrations";
import { PRAYERS } from "../curriculum/prayers";
import { colors, radius } from "../theme";

export default function Pray() {
  const go = (prayer?: string) => router.push({ pathname: "/talk", params: { mode: "pray", ...(prayer ? { prayer } : {}) } });
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={{ flex: 1, backgroundColor: "#FBF1E2" }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ height: 230, overflow: "hidden" }}>
          <SunsetScene height={230} />
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => goBack()} style={styles.back}>
            <Text style={{ fontSize: 24, color: colors.ink, marginTop: -2 }}>‹</Text>
          </Pressable>
          <Text style={styles.title}>Teach Me to Pray</Text>
        </View>
        <View style={styles.body}>
          <View style={styles.card}>
            <Text style={styles.h}>Let's pray together!</Text>
            <Text style={styles.sub}>I'll say a short phrase, and you can say it after me. 🤍</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => go()} style={({ pressed }) => [styles.talk, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
            <Text style={styles.talkText}>💬  Just talk to God</Text>
          </Pressable>
          <View style={styles.list}>
            {PRAYERS.map((p, i) => (
              <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.title} onPress={() => go(p.id)} style={({ pressed }) => [styles.row, i === 0 ? styles.rowFirst : null, { opacity: pressed ? 0.8 : 1 }]}>
                <Text style={{ fontSize: 26 }}>{p.emoji}</Text>
                <Text style={styles.rowText}>{p.title}</Text>
                <Text style={{ fontSize: 20, color: colors.inkSoft }}>›</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  back: { position: "absolute", top: 44, left: 16, width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,253,249,0.9)" },
  title: { position: "absolute", top: 50, left: 70, right: 70, textAlign: "center", fontFamily: "Georgia", fontSize: 24, fontWeight: "700", color: colors.ink },
  body: { paddingHorizontal: 18, marginTop: -60, maxWidth: 640, width: "100%", alignSelf: "center" },
  card: { backgroundColor: "#FFF9EC", borderRadius: 24, padding: 18, alignItems: "center", borderWidth: 1, borderColor: "rgba(201,164,92,0.35)" },
  h: { fontFamily: "Georgia", fontSize: 24, fontWeight: "700", color: colors.ink },
  sub: { fontSize: 16, color: colors.inkSoft, textAlign: "center", marginTop: 6, lineHeight: 22 },
  talk: { marginTop: 14, backgroundColor: "#5F8A4E", borderRadius: radius.pill, paddingVertical: 16, alignItems: "center", borderWidth: 4, borderColor: "#B9D3A4" },
  talkText: { color: colors.white, fontSize: 19, fontWeight: "800" },
  list: { marginTop: 14, backgroundColor: "#FFF9EC", borderRadius: 24, overflow: "hidden", borderWidth: 1, borderColor: "rgba(201,164,92,0.35)" },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: "#EFE2C8" },
  rowFirst: { borderTopWidth: 0 },
  rowText: { flex: 1, fontSize: 17, fontWeight: "600", color: colors.ink },
});
