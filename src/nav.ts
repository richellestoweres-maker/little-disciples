import { router } from "expo-router";

// Back that always works. On the web, a reloaded or directly opened page has no history,
// so fall back to the home screen.
export function goBack(fallback: "/home" | "/parent" | "/" = "/home") {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
