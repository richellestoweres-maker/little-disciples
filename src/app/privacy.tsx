import { router } from "expo-router";
import { goBack } from "../nav";
import React from "react";
import { Text, View } from "react-native";
import { BigButton, Card, H1, H2, P, Screen } from "../components/ui";
import { colors } from "../theme";

const SECTIONS: { title: string; points: string[] }[] = [
  {
    title: "The teacher is AI",
    points: [
      "Miss Hope and Teacher Sam are AI learning helpers, a computer program. They are not real people, and they say so when asked.",
      "We recommend a grown up stays nearby during sessions.",
    ],
  },
  {
    title: "What we save",
    points: [
      "Your child's age, a first name or nickname if you add one, and learning progress.",
      "Short session summaries and any alerts, so you can see what your child is learning.",
      "No ads, ever. We never sell your family's information.",
    ],
  },
  {
    title: "Voice",
    points: [
      "Live conversations are processed by ElevenLabs and an AI language model to understand and answer your child.",
      "Voice recordings are turned off. The voice provider keeps conversation text for no more than 30 days.",
    ],
  },
  {
    title: "Safety",
    points: [
      "If your child says something that sounds unsafe, the teacher encourages them to tell a trusted grown up and may send you a private alert.",
      "The teacher never asks for personal details like addresses or school names.",
    ],
  },
  {
    title: "Your choices",
    points: ["You can edit or remove a child's profile at any time.", "You can delete all of your family's data from the parent area."],
  },
];

export default function Privacy() {
  return (
    <Screen>
      <BigButton label="Back" small color={colors.beige} textColor={colors.ink} onPress={() => goBack("/")} style={{ alignSelf: "flex-start" }} />
      <H1>Privacy and safety</H1>
      {SECTIONS.map((s) => (
        <View key={s.title}>
          <H2>{s.title}</H2>
          <Card>
            {s.points.map((p) => (
              <View key={p} style={{ flexDirection: "row", gap: 10, marginBottom: 8 }}>
                <Text style={{ color: colors.sageDeep, fontSize: 18 }}>•</Text>
                <P style={{ flex: 1 }}>{p}</P>
              </View>
            ))}
          </Card>
        </View>
      ))}
      <P style={{ fontSize: 13, marginBottom: 24 }}>Questions? Email hello@johnnieandjane.com.</P>
    </Screen>
  );
}
