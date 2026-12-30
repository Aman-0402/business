import { useSyncExternalStore } from "react";

/** Which language the messages, plan sheets and images go out in. English first by default: send English, then Hindi as a second message. */
export type Lang = "en" | "hi" | "both";

const KEY = "business-leads-language";
const listeners = new Set<() => void>();
const read = (): Lang => {
  try { const v = localStorage.getItem(KEY); return v === "hi" || v === "both" ? v : "en"; } catch { return "en"; }
};
export function setLanguage(lang: Lang) {
  try { localStorage.setItem(KEY, lang); } catch { /* private mode: it still changes for this visit through the listeners */ }
  listeners.forEach((f) => f());
}
export const useLanguage = (): Lang =>
  useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, read, () => "en");
