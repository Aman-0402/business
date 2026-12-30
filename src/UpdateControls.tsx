import { useId, useState } from "react";
import { RefreshCw } from "lucide-react";
import { autoUpdateOn, setAutoUpdate, updateNow } from "./update";

const built = typeof __BUILD_TIME__ === "string" ? new Date(__BUILD_TIME__).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "";

/** Sidebar: load the newest version by hand (clears the saved copy of the app, keeps every lead), and choose to do it on every open. */
export default function UpdateControls() {
  const heading = useId();
  const [auto, setAuto] = useState(autoUpdateOn);
  const [state, setState] = useState<"idle" | "busy" | "offline">("idle");
  async function update() {
    setState("busy");
    try { await updateNow(); } catch { setState("offline"); }
  }
  return (
    <div className="grid gap-1 border-t border-side-line pt-4" aria-labelledby={heading}>
      <h2 id={heading} className="side-heading">App</h2>
      <button className="side-item" disabled={state === "busy"} onClick={() => void update()}>
        <RefreshCw size={16} className={state === "busy" ? "animate-spin" : ""} aria-hidden />{state === "busy" ? "Getting the newest version..." : "Update app now"}
      </button>
      <label className="side-item cursor-pointer focus-within:outline-2 focus-within:outline-side-ink">
        <input type="checkbox" className="size-4 accent-[var(--color-accent)]" checked={auto}
          onChange={(e) => { setAuto(e.target.checked); setAutoUpdate(e.target.checked); }} />
        <span>Newest version on every open</span>
      </label>
      <p className="px-3 text-xs text-side-muted" role="status">
        {state === "offline" ? "No internet. Nothing was changed." : "Your leads and notes are kept."}
        {built && <> Version {built}.</>}
      </p>
    </div>
  );
}
