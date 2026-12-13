// When a parent taps the daily nudge, open that child's session and start it.
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import type { NudgeData } from "../notifications";
import { useApp } from "../state/AppState";

export function NudgeListener() {
  if (Platform.OS === "web") return null;
  return <Listener />;
}

function Listener() {
  const { ready, children, setActiveChild } = useApp();
  const last = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || !last) return;
    if (last.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = last.notification.request.identifier + last.notification.date;
    if (handled.current === id) return;
    const data = last.notification.request.content.data as Partial<NudgeData> | undefined;
    if (data?.kind !== "nudge" || !data.childId || !children.some((c) => c.id === data.childId)) return;
    handled.current = id;
    (async () => {
      await setActiveChild(data.childId!);
      router.push({ pathname: "/talk", params: { mode: data.mode ?? "adventure", autostart: "1" } });
      await Notifications.clearLastNotificationResponseAsync();
    })();
  }, [ready, last, children, setActiveChild]);

  return null;
}
