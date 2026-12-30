/** Getting the newest version of the app. Lead data (IndexedDB, localStorage) is never touched here. */

const AUTO_KEY = "business-leads-auto-update";
const TRIED_KEY = "business-leads-update-tried";

/** On by default: every time the app is opened it checks, and loads a newer version at once. */
export const autoUpdateOn = () => { try { return localStorage.getItem(AUTO_KEY) !== "off"; } catch { return true; } };
export const setAutoUpdate = (on: boolean) => { try { localStorage.setItem(AUTO_KEY, on ? "on" : "off"); } catch { /* ignore */ } };

/** The home page as the server has it now, never from a cache. Throws when offline. */
async function liveHtml() {
  const response = await fetch(`${import.meta.env.BASE_URL}?check=${Date.now()}`, { cache: "no-store" });
  if (!response.ok) throw new Error(String(response.status));
  return response.text();
}

/** True when the server has a different build than the one running in this tab (compares the hashed script name). */
export async function newVersionAvailable(): Promise<boolean> {
  const live = /assets\/(index-[^"]+\.js)/.exec(await liveHtml())?.[1];
  const mine = [...document.scripts].map((s) => s.src).find((s) => s.includes("/assets/index-"));
  return Boolean(live && mine && !mine.endsWith(live));
}

/** Throw away the saved copies of the app (service worker, caches, the browser's copy of the page) and load it fresh. */
export async function updateNow() {
  await liveHtml(); // offline: stop here, so the offline copy is kept
  try { await Promise.all((await navigator.serviceWorker?.getRegistrations() ?? []).map((r) => r.unregister())); } catch { /* ignore */ }
  try { await Promise.all((await caches.keys()).map((k) => caches.delete(k))); } catch { /* ignore */ }
  const url = new URL(location.href);
  url.searchParams.set("fresh", String(Date.now()));
  location.replace(url.toString());
}

/** When the app opens: if the server has a newer build, load it (auto on) or offer it (auto off). Once per visit, so it cannot loop. */
export async function checkOnOpen() {
  try {
    const clean = new URL(location.href);
    if (clean.searchParams.has("fresh")) { clean.searchParams.delete("fresh"); history.replaceState(null, "", clean.toString()); }
    if (sessionStorage.getItem(TRIED_KEY)) return;
    sessionStorage.setItem(TRIED_KEY, "1");
    if (!(await newVersionAvailable())) return;
    if (autoUpdateOn()) await updateNow();
    else window.dispatchEvent(new Event("app-updated"));
  } catch { /* offline or blocked: keep what is here */ }
}
