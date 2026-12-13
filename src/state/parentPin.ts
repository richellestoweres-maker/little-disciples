// A 4 digit parent PIN keeps children out of the parent dashboard.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "little_disciples_parent_pin";

async function getRaw() {
  if (Platform.OS === "web") return AsyncStorage.getItem(KEY);
  return SecureStore.getItemAsync(KEY);
}

export async function hasPin() {
  return !!(await getRaw());
}

export async function setPin(pin: string) {
  if (!/^\d{4}$/.test(pin)) throw new Error("PIN must be 4 numbers");
  if (Platform.OS === "web") await AsyncStorage.setItem(KEY, pin);
  else await SecureStore.setItemAsync(KEY, pin);
  markUnlocked();
}

export async function checkPin(pin: string) {
  const ok = (await getRaw()) === pin;
  if (ok) markUnlocked();
  return ok;
}

// After a correct PIN, the dashboard stays open for a few minutes so parents are not asked again and again.
let unlockedUntil = 0;
export function markUnlocked(minutes = 5) {
  unlockedUntil = Date.now() + minutes * 60 * 1000;
}
export function isUnlocked() {
  return Date.now() < unlockedUntil;
}
