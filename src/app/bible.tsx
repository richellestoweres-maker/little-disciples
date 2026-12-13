import { router } from "expo-router";
import { goBack } from "../nav";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { BOOKS, type BibleBook } from "../bible/bible";
import { BigButton, H1, H2, P, Screen } from "../components/ui";
import { colors, radius } from "../theme";

export default function BibleExplorer() {
  const [book, setBook] = useState<BibleBook | null>(null);

  if (book) {
    return (
      <Screen>
        <BigButton label="All books" small color={colors.beige} textColor={colors.ink} onPress={() => setBook(null)} style={{ alignSelf: "flex-start" }} />
        <H1>{book.name}</H1>
        <P style={{ marginBottom: 16 }}>Pick a chapter.</P>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {Array.from({ length: book.chapters }, (_, i) => i + 1).map((c) => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={`${book.name} chapter ${c}`}
              onPress={() => router.push({ pathname: "/talk", params: { mode: "explore", book: book.id, chapter: String(c) } })}
              style={({ pressed }) => ({ width: 58, height: 58, borderRadius: radius.md, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.8 : 1 })}
            >
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.ink }}>{c}</Text>
            </Pressable>
          ))}
        </View>
      </Screen>
    );
  }

  const section = (t: "OT" | "NT") => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {BOOKS.filter((b) => b.testament === t).map((b) => (
        <Pressable
          key={b.id}
          accessibilityRole="button"
          accessibilityLabel={b.name}
          onPress={() => setBook(b)}
          style={({ pressed }) => ({ width: "31%", minHeight: 56, borderRadius: radius.md, backgroundColor: t === "OT" ? colors.white : colors.creamDeep, padding: 10, justifyContent: "center", opacity: pressed ? 0.8 : 1 })}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: colors.ink, textAlign: "center" }}>{b.name}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <Screen>
      <BigButton label="Back" small color={colors.beige} textColor={colors.ink} onPress={() => goBack()} style={{ alignSelf: "flex-start" }} />
      <H1>Explore the Bible</H1>
      <P>Pick any book. Your teacher will tell it just for you.</P>
      <BigButton label="Ask me what to explore" emoji="🧭" onPress={() => router.push({ pathname: "/talk", params: { mode: "explore" } })} style={{ marginTop: 16 }} />
      <H2>Old Testament</H2>
      {section("OT")}
      <H2>New Testament</H2>
      {section("NT")}
      <View style={{ height: 24 }} />
    </Screen>
  );
}
