import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

export type OrbState = "idle" | "connecting" | "listening" | "speaking" | "paused";

const LABEL: Record<OrbState, string> = {
  idle: "Ready",
  connecting: "Getting ready...",
  listening: "Listening",
  speaking: "Speaking",
  paused: "Paused",
};

export function VoiceOrb({ state, night }: { state: OrbState; night?: boolean }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(0);
    if (state === "paused" || state === "idle") return;
    const speed = state === "speaking" ? 700 : state === "connecting" ? 1200 : 1800;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [state, pulse]);

  const core = state === "speaking" ? colors.gold : state === "listening" ? colors.sage : night ? colors.moonSoft : colors.sky;
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, state === "speaking" ? 1.18 : 1.08] });
  const haloScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1.1, 1.45] });
  const haloOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.08] });

  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Teacher is ${LABEL[state]}`}>
      <Animated.View style={[styles.halo, { backgroundColor: core, opacity: haloOpacity, transform: [{ scale: haloScale }] }]} />
      <Animated.View style={[styles.orb, { backgroundColor: core, transform: [{ scale }] }]}>
        <View style={styles.shine} />
      </Animated.View>
      <Text style={[styles.label, { color: night ? colors.moon : colors.ink }]}>{LABEL[state]}</Text>
    </View>
  );
}

const SIZE = 180;
const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center", height: SIZE * 1.7 },
  halo: { position: "absolute", width: SIZE, height: SIZE, borderRadius: SIZE / 2, top: SIZE * 0.25 },
  orb: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: "center", justifyContent: "flex-start", overflow: "hidden" },
  shine: { width: SIZE * 0.5, height: SIZE * 0.3, borderRadius: SIZE, backgroundColor: "rgba(255,255,255,0.35)", marginTop: SIZE * 0.12 },
  label: { marginTop: 24, fontSize: 18, fontWeight: "700", letterSpacing: 0.5 },
});
