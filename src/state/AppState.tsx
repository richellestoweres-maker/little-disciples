import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { store } from "../data/store";
import type { ChildProfile } from "../types";

type AppState = {
  ready: boolean;
  signedIn: boolean;
  consent: boolean;
  children: ChildProfile[];
  activeChild: ChildProfile | null;
  setActiveChild: (id: string | null) => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AppState | null>(null);
const ACTIVE_KEY = "little-disciples-active-child";

export function AppStateProvider({ children: kids }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [consent, setConsent] = useState(false);
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const email = await store.currentParentEmail();
      setSignedIn(!!email);
      if (email) {
        const [c, list, saved] = await Promise.all([store.hasConsent(), store.listChildren(), AsyncStorage.getItem(ACTIVE_KEY)]);
        setConsent(c);
        setChildren(list);
        setActiveId(saved && list.some((k) => k.id === saved) ? saved : list[0]?.id ?? null);
      } else {
        setChildren([]);
        setConsent(false);
      }
    } catch (e) {
      console.warn("refresh failed", e);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setActiveChild = useCallback(async (id: string | null) => {
    setActiveId(id);
    if (id) await AsyncStorage.setItem(ACTIVE_KEY, id);
    else await AsyncStorage.removeItem(ACTIVE_KEY);
  }, []);

  const activeChild = children.find((c) => c.id === activeId) ?? null;

  return (
    <Ctx.Provider value={{ ready, signedIn, consent, children, activeChild, setActiveChild, refresh }}>{kids}</Ctx.Provider>
  );
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be inside AppStateProvider");
  return v;
}
