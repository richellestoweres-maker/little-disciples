import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, Platform, Pressable, Text, View } from "react-native";
import { PinGate } from "../../components/PinGate";
import { Banner, BigButton, Card, Field, H1, H2, P, Screen } from "../../components/ui";
import { config } from "../../config";
import { cancelAllNudges } from "../../notifications";
import { lessonById, LESSONS } from "../../curriculum/lessons";
import { store, type PrayerRequest } from "../../data/store";
import { useApp } from "../../state/AppState";
import { colors, radius } from "../../theme";
import { AGE_GROUPS, ageGroupFor, displayName, type LessonProgress, type ParentAlert, type SessionLog, type VerseProgress } from "../../types";

const CATEGORY_LABEL: Record<ParentAlert["category"], string> = {
  safety: "Safety",
  distress: "Feelings",
  big_question: "Big question",
  other: "Note",
};

function confirm(title: string, message: string, onYes: () => void) {
  if (Platform.OS === "web") {
    // eslint-disable-next-line no-alert
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: "Yes", style: "destructive", onPress: onYes },
  ]);
}

export default function ParentDashboard() {
  return (
    <PinGate onCancel={() => (router.canGoBack() ? router.back() : router.replace("/"))}>
      <Dashboard />
    </PinGate>
  );
}

function Dashboard() {
  const { children, activeChild, setActiveChild, refresh } = useApp();
  const [alerts, setAlerts] = useState<ParentAlert[]>([]);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [verses, setVerses] = useState<VerseProgress[]>([]);
  const [sessions, setSessions] = useState<SessionLog[]>([]);
  const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
  const [newPrayer, setNewPrayer] = useState("");
  const [email, setEmail] = useState<string | null>(null);

  const load = useCallback(async () => {
    await refresh();
    setEmail(await store.currentParentEmail());
    setAlerts(await store.listAlerts().catch(() => []));
    setPrayers(await store.listPrayerRequests().catch(() => []));
  }, [refresh]);

  const loadChild = useCallback(async (id: string | undefined) => {
    if (!id) return;
    setProgress(await store.getProgress(id).catch(() => []));
    setVerses(await store.listVerses(id).catch(() => []));
    setSessions(await store.listSessions(id).catch(() => []));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useFocusEffect(
    useCallback(() => {
      loadChild(activeChild?.id);
    }, [activeChild?.id, loadChild]),
  );

  const openAlerts = alerts.filter((a) => !a.acknowledged);
  const done = progress.filter((p) => p.completed);
  const childName = (id: string) => { const c = children.find((k) => k.id === id); return c ? displayName(c) : "Child"; };

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <H1>Parent Dashboard</H1>
      </View>
      {!config.cloudEnabled ? <Banner tone="warn" text="Development Mode. Data is on this device only and live voice is off." /> : null}

      {openAlerts.length ? (
        <>
          <H2>Needs your attention</H2>
          {openAlerts.map((a) => (
            <Card key={a.id} color={a.category === "safety" ? "#F6E1DA" : colors.white}>
              <Text style={{ fontWeight: "700", color: a.category === "safety" ? colors.danger : colors.terracottaDeep }}>
                {CATEGORY_LABEL[a.category]} · {childName(a.childId)} · {new Date(a.createdAt).toLocaleDateString()}
              </Text>
              <P style={{ marginVertical: 8 }} color={colors.ink}>{a.summary}</P>
              <BigButton label="Mark as handled" small color={colors.sageDeep} onPress={async () => { await store.acknowledgeAlert(a.id); load(); }} />
            </Card>
          ))}
        </>
      ) : null}

      <H2>Children</H2>
      {children.map((c) => (
        <Pressable key={c.id} accessibilityRole="button" onPress={() => setActiveChild(c.id)}>
          <Card color={activeChild?.id === c.id ? colors.goldSoft : colors.white} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View>
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.ink }}>{displayName(c)}, {c.age} · {AGE_GROUPS[ageGroupFor(c.age)].label}</Text>
              <P>Up next: {lessonById(c.currentLessonId)?.title}</P>
            </View>
            <BigButton label="Edit" small color={colors.beige} textColor={colors.ink} onPress={() => router.push({ pathname: "/parent/child", params: { id: c.id } })} style={{ marginBottom: 0 }} />
          </Card>
        </Pressable>
      ))}
      <BigButton label="Add a child" emoji="➕" small color={colors.sky} textColor={colors.ink} onPress={() => router.push("/parent/child")} />

      {activeChild ? (
        <>
          <BigButton label={`Hand the app to ${displayName(activeChild)}`} emoji="👧" onPress={() => router.replace("/home")} />

          <H2>{displayName(activeChild)}'s learning</H2>
          <Card>
            <Text style={{ fontWeight: "700", color: colors.ink }}>Bible stories: {done.length} of {LESSONS.length}</Text>
            <View style={{ height: 10, backgroundColor: colors.creamDeep, borderRadius: radius.pill, marginVertical: 10, overflow: "hidden" }}>
              <View style={{ width: `${(done.length / LESSONS.length) * 100}%`, height: "100%", backgroundColor: colors.sageDeep }} />
            </View>
            {done.slice(-5).map((p) => (
              <P key={p.lessonId} style={{ marginBottom: 6 }}>✓ {lessonById(p.lessonId)?.title}{p.note ? `: ${p.note}` : ""}</P>
            ))}
            <Text style={{ fontWeight: "700", color: colors.ink, marginTop: 10 }}>Memory verses</Text>
            <P>{verses.length ? verses.map((v) => `${v.reference} (${v.status})`).join(", ") : "None yet"}</P>
          </Card>

          <H2>Recent sessions</H2>
          {sessions.length === 0 ? <P>No sessions yet.</P> : null}
          {sessions.slice(0, 6).map((s) => (
            <Card key={s.id}>
              <Text style={{ fontWeight: "700", color: colors.ink }}>
                {new Date(s.startedAt).toLocaleDateString()} · {s.mode} · {s.plannedMinutes} min
              </Text>
              {s.summary ? <P style={{ marginTop: 4 }}>{s.summary}</P> : null}
            </Card>
          ))}

          {done.length ? (
            <>
              <H2>Talk about it as a family</H2>
              <Card color={colors.creamDeep}>
                {(() => {
                  const last = lessonById(done[done.length - 1].lessonId);
                  return last ? <P color={colors.ink}>Ask {displayName(activeChild)}: "Can you tell me the story of {last.title}?" Then share a time you needed to remember this: {last.takeaway}</P> : null;
                })()}
              </Card>
            </>
          ) : null}
        </>
      ) : null}

      <H2>Family prayer requests</H2>
      <P style={{ marginBottom: 8 }}>The teacher may suggest praying for these.</P>
      {prayers.map((p) => (
        <Card key={p.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12 }}>
          <P color={colors.ink} style={{ flex: 1 }}>{p.text}</P>
          <Pressable accessibilityRole="button" accessibilityLabel="Remove" onPress={async () => { await store.removePrayerRequest(p.id); load(); }}>
            <Text style={{ color: colors.terracottaDeep, fontWeight: "700", padding: 8 }}>Remove</Text>
          </Pressable>
        </Card>
      ))}
      <Field label="Add a prayer request" value={newPrayer} onChangeText={setNewPrayer} placeholder="Grandma's surgery on Friday" maxLength={200} />
      <BigButton label="Add" small disabled={!newPrayer.trim()} onPress={async () => { await store.addPrayerRequest(newPrayer.trim()); setNewPrayer(""); load(); }} />

      <H2>Account and privacy</H2>
      <Card>
        <P color={colors.ink}>{config.cloudEnabled ? `Signed in as ${email ?? ""}` : "Development Mode"}</P>
        <P style={{ marginTop: 6 }}>No audio is stored. Session summaries, progress and alerts are stored so you can see what your child is learning.</P>
      </Card>
      {config.cloudEnabled ? (
        <BigButton label="Sign out" small color={colors.beige} textColor={colors.ink} onPress={async () => { await store.signOut(); await refresh(); router.replace("/"); }} />
      ) : null}
      <BigButton
        label="Delete all family data"
        small
        color={colors.danger}
        onPress={() =>
          confirm("Delete everything?", "This permanently deletes every child profile, all progress, alerts and history, and the voice provider's conversation records. This cannot be undone.", async () => {
            try {
              await store.deleteAllData();
              await cancelAllNudges().catch(() => {});
              await setActiveChild(null);
              await refresh();
              router.replace("/");
            } catch (e: any) {
              Alert.alert("Could not delete", e?.message ?? "Please try again.");
            }
          })
        }
      />
    </Screen>
  );
}
