import { router, usePathname } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import { colors } from "../theme";

type TabId = "home" | "bible" | "progress" | "parent";

function Icon({ id, active }: { id: TabId; active: boolean }) {
  const c = active ? colors.terracottaDeep : colors.inkSoft;
  return (
    <Svg width={28} height={28} viewBox="0 0 28 28">
      {id === "home" && <Path d="M4 13 L14 4 L24 13 L24 24 L17 24 L17 17 L11 17 L11 24 L4 24 Z" fill={active ? colors.gold : "none"} stroke={c} strokeWidth={2} strokeLinejoin="round" />}
      {id === "bible" && <Path d="M3 7 Q8 5 14 7 L14 23 Q8 21 3 23 Z M25 7 Q20 5 14 7 L14 23 Q20 21 25 23 Z" fill="none" stroke={c} strokeWidth={2} strokeLinejoin="round" />}
      {id === "progress" && (
        <>
          <Rect x={5} y={15} width={4} height={9} rx={1.5} fill={c} />
          <Rect x={12} y={10} width={4} height={14} rx={1.5} fill={c} />
          <Rect x={19} y={5} width={4} height={19} rx={1.5} fill={c} />
        </>
      )}
      {id === "parent" && (
        <>
          <Circle cx={14} cy={9} r={5} fill="none" stroke={c} strokeWidth={2} />
          <Path d="M5 25 Q6 16 14 16 Q22 16 23 25" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

const TABS: { id: TabId; label: string; href: "/home" | "/bible" | "/journey" | "/parent" }[] = [
  { id: "home", label: "Home", href: "/home" },
  { id: "bible", label: "Bible", href: "/bible" },
  { id: "progress", label: "Progress", href: "/journey" },
  { id: "parent", label: "Parent", href: "/parent" },
];

export function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const tab = (t: (typeof TABS)[number]) => {
    const active = path === t.href;
    return (
      <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={t.label} onPress={() => !active && router.replace(t.href)} style={styles.tab}>
        <Icon id={t.id} active={active} />
        <Text style={[styles.label, { color: active ? colors.terracottaDeep : colors.inkSoft }]}>{t.label}</Text>
      </Pressable>
    );
  };
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {tab(TABS[0])}
      {tab(TABS[1])}
      <View style={styles.micSlot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Talk with my Bible teacher"
          onPress={() => router.push({ pathname: "/talk", params: { mode: "adventure" } })}
          style={({ pressed }) => [styles.mic, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}
        >
          <Svg width={38} height={38} viewBox="0 0 38 38">
            <Rect x={13} y={4} width={12} height={20} rx={6} fill={colors.white} />
            <Path d="M8 18 Q8 29 19 29 Q30 29 30 18" stroke={colors.white} strokeWidth={3} fill="none" strokeLinecap="round" />
            <Path d="M19 29 L19 35 M13 35 L25 35" stroke={colors.white} strokeWidth={3} strokeLinecap="round" />
          </Svg>
        </Pressable>
      </View>
      {tab(TABS[2])}
      {tab(TABS[3])}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#FFFBF2",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    paddingHorizontal: 8,
    shadowColor: "#8a7a60",
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  tab: { flex: 1, alignItems: "center", paddingVertical: 4 },
  label: { fontSize: 13, fontWeight: "600", marginTop: 2 },
  micSlot: { flex: 1.2, alignItems: "center" },
  mic: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginTop: -40,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: "#F8E7B8",
    shadowColor: colors.gold,
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
});
