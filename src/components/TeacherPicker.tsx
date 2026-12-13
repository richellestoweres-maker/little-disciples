import React from "react";
import { Pressable, Text, View } from "react-native";
import { TEACHERS } from "../session/teachers";
import { colors, radius } from "../theme";
import { TeacherAvatar } from "./Illustrations";

export function TeacherPicker({ value, onChange, dark }: { value: string | null; onChange: (voiceId: string) => void; dark?: boolean }) {
  const selected = TEACHERS.find((t) => t.voiceId === value)?.voiceId ?? TEACHERS[0].voiceId;
  return (
    <View style={{ flexDirection: "row", gap: 12 }}>
      {TEACHERS.map((t) => {
        const on = t.voiceId === selected;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t.name}
            onPress={() => onChange(t.voiceId)}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 12,
              borderRadius: radius.lg,
              borderWidth: 3,
              borderColor: on ? colors.gold : "transparent",
              backgroundColor: dark ? colors.nightCard : colors.white,
            }}
          >
            <TeacherAvatar size={84} look={t.look} />
            <Text style={{ marginTop: 8, fontWeight: "700", fontSize: 16, color: dark ? colors.moon : colors.ink }}>{t.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
