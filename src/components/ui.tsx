import React from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, dayPalette, radius, space, type, type Palette } from "../theme";

export function Screen({ children, palette = dayPalette, scroll = true }: { children: React.ReactNode; palette?: Palette; scroll?: boolean }) {
  const inner = <View style={styles.inner}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.bg }}>
      {scroll ? <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function H1({ children, color = colors.ink }: { children: React.ReactNode; color?: string }) {
  return <Text style={[type.display, { color, marginBottom: space.sm }]}>{children}</Text>;
}

export function H2({ children, color = colors.ink }: { children: React.ReactNode; color?: string }) {
  return <Text style={[type.title, { color, marginTop: space.lg, marginBottom: space.sm }]}>{children}</Text>;
}

export function P({ children, color = colors.inkSoft, style }: { children: React.ReactNode; color?: string; style?: any }) {
  return <Text style={[type.body, { color }, style]}>{children}</Text>;
}

export function Card({ children, style, color = colors.white }: { children: React.ReactNode; style?: ViewStyle; color?: string }) {
  return <View style={[styles.card, { backgroundColor: color }, style]}>{children}</View>;
}

type BtnProps = {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  emoji?: string;
  subtitle?: string;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
};

export function BigButton({ label, onPress, color = colors.sageDeep, textColor = colors.white, emoji, subtitle, disabled, loading, small, style, accessibilityHint }: BtnProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        small && styles.btnSmall,
        { backgroundColor: color, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          {emoji ? <Text style={{ fontSize: small ? 20 : 28 }}>{emoji}</Text> : null}
          <View style={{ flexShrink: 1 }}>
            <Text style={[type.button, { color: textColor, fontSize: small ? 16 : 19 }]}>{label}</Text>
            {subtitle ? <Text style={[type.small, { color: textColor, opacity: 0.85 }]}>{subtitle}</Text> : null}
          </View>
        </View>
      )}
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={[type.small, { color: colors.inkSoft, marginBottom: 4, fontWeight: "600" }]}>{label}</Text>
      <TextInput placeholderTextColor={colors.inkSoft} style={[styles.input, style]} {...rest} />
    </View>
  );
}

export function Chip({ label, selected, onPress, dark }: { label: string; selected?: boolean; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? (dark ? colors.goldSoft : colors.sageDeep) : dark ? colors.nightCard : colors.white },
      ]}
    >
      <Text style={{ fontWeight: "600", color: selected ? (dark ? colors.night : colors.white) : dark ? colors.moon : colors.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Banner({ text, tone = "info" }: { text: string; tone?: "info" | "warn" }) {
  return (
    <View style={[styles.banner, { backgroundColor: tone === "warn" ? colors.goldSoft : colors.sky }]}>
      <Text style={[type.small, { color: colors.ink, fontWeight: "600" }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { flex: 1, padding: space.lg, maxWidth: 640, width: "100%", alignSelf: "center" },
  card: { borderRadius: radius.lg, padding: space.lg, marginBottom: space.md, shadowColor: "#8a7a60", shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  btn: { minHeight: 64, borderRadius: radius.lg, paddingHorizontal: space.lg, paddingVertical: space.md, justifyContent: "center", marginBottom: space.md },
  btnSmall: { minHeight: 48, paddingVertical: space.sm, borderRadius: radius.md },
  input: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.beige, paddingHorizontal: space.md, paddingVertical: 14, fontSize: 17, color: colors.ink },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill, marginRight: 8, marginBottom: 8, borderWidth: 1, borderColor: colors.beige },
  banner: { borderRadius: radius.md, padding: space.md, marginBottom: space.md },
});
