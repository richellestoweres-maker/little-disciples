import { router } from "expo-router";
import { goBack } from "../nav";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { BigButton, H1, P, Screen } from "../components/ui";
import { PRAYERS } from "../curriculum/prayers";
import { colors, radius } from "../theme";

export default function Pray() {
  const go = (prayer?: string) => router.push({ pathname: "/talk", params: { mode: "pray", ...(prayer ? { prayer } : {}) } });
  return (
    <Screen>
      <BigButton label="Back" small color={colors.beige} textColor={colors.ink} onPress={() => goBack()} style={{ alignSelf: "flex-start" }} />
      <H1>Teach Me to Pray</H1>
      <P style={{ marginBottom: 16 }}>Pick a prayer, or just start talking.</P>
      <BigButton label="Let's just talk to God" emoji="💬" onPress={() => go()} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {PRAYERS.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={p.title}
            onPress={() => go(p.id)}
            style={({ pressed }) => ({ width: "47.5%", minHeight: 100, borderRadius: radius.lg, backgroundColor: colors.white, padding: 16, justifyContent: "space-between", opacity: pressed ? 0.85 : 1 })}
          >
            <Text style={{ fontSize: 30 }}>{p.emoji}</Text>
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.ink }}>{p.title}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
