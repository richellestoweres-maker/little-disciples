// Daily nudge: an optional local reminder at a time the parent picks.
// Tapping it opens the app and starts that child's session right away.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { ChildProfile, SessionMode } from "./types";

const CHANNEL = "daily-nudge";

const MESSAGES: Record<SessionMode, string> = {
  adventure: "Time for today's Bible adventure!",
  pray: "Time to talk with God together.",
  ask: "Got a question about God? Your teacher is ready.",
  grow: "Time to grow with God today.",
  bedtime: "Time for Bedtime With Jesus.",
  explore: "Time to explore the Bible!",
  games: "Time for a Bible game!",
};

export type NudgeData = { kind: "nudge"; childId: string; mode: SessionMode };

export function setupNotificationHandler() {
  if (Platform.OS === "web") return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Daily Bible time",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  return asked.granted;
}

async function cancelForChild(childId: string) {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => (n.content.data as Partial<NudgeData> | undefined)?.childId === childId)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

// Returns false if the parent turned on a nudge but did not allow notifications.
export async function syncDailyNudge(child: ChildProfile): Promise<boolean> {
  if (Platform.OS === "web") return true;
  await cancelForChild(child.id);
  if (!child.nudgeTime) return true;
  const m = /^(\d{1,2}):(\d{2})$/.exec(child.nudgeTime);
  if (!m) return true;
  if (!(await ensurePermission())) return false;
  const data: NudgeData = { kind: "nudge", childId: child.id, mode: child.nudgeMode };
  await Notifications.scheduleNotificationAsync({
    content: { title: child.name.trim() ? `${child.name.trim()}, ${MESSAGES[child.nudgeMode]}` : MESSAGES[child.nudgeMode], body: "Tap to start.", data },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: Number(m[1]),
      minute: Number(m[2]),
      channelId: CHANNEL,
    },
  });
  return true;
}

export async function cancelAllNudges() {
  if (Platform.OS === "web") return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
