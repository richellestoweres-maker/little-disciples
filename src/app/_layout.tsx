import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NudgeListener } from "../components/NudgeListener";
import { setupNotificationHandler } from "../notifications";
import { AppStateProvider } from "../state/AppState";
import { colors } from "../theme";

setupNotificationHandler();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar style="dark" />
        <NudgeListener />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream }, animation: "fade" }} />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
