import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";
import { useApp } from "../state/AppState";
import { colors } from "../theme";

// Decides where to go when the app opens.
export default function Index() {
  const { ready, signedIn, consent, children, activeChild } = useApp();
  if (!ready)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cream }}>
        <ActivityIndicator color={colors.sageDeep} />
      </View>
    );
  if (!signedIn) return <Redirect href="/sign-in" />;
  if (!consent) return <Redirect href="/consent" />;
  if (children.length === 0) return <Redirect href="/parent/child" />;
  if (!activeChild) return <Redirect href="/parent" />;
  return <Redirect href="/home" />;
}
