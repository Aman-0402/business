import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies text to the clipboard (WhatsApp keeps *bold* and _italic_ marks as typed). Falls back to a hidden textarea on old browsers. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.append(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  async function copy() {
    setState((await copyText(text)) ? "done" : "failed");
    window.setTimeout(() => setState("idle"), 2000);
  }
  return (
    <button type="button" className="btn" onClick={() => void copy()}>
      {state === "done" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Could not copy" : label}</span>
    </button>
  );
}
