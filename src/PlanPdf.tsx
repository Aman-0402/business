import { useState } from "react";
import { Download, ExternalLink, FileText, MessageCircle, Share2 } from "lucide-react";
import CopyButton from "./CopyButton";
import { PLANS, TIERS, imageChoices, imageUrl, planByKey, planFor, planMessage, planWhatsappUrl, tierByKey, tierFileName, tierUrl } from "./plans.js";
import { FOLLOW_UP } from "./messages.js";
import { canShareFiles, shareFile } from "./share.js";
import type { Row } from "./types";
import { UNREACHABLE } from "./data.js";

type Props = { row: Row };

/**
 * Website plans and prices as a PDF, ready to send to this lead. The right one is picked from the business type; change it if it is wrong.
 * The files live on the freelancer site (logo, watermark and prices already on them).
 */
export default function PlanPdf({ row }: Props) {
  const suggested = planFor(row);
  const [key, setKey] = useState(suggested?.key ?? "general");
  const [tierKey, setTierKey] = useState("basic");
  const [imageKey, setImageKey] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const plan = planByKey(key);
  const tier = tierByKey(tierKey)!;
  const blocked = UNREACHABLE.includes(row.status);

  async function fetchPdf() {
    const response = await fetch(tierUrl(tier));
    if (!response.ok) throw new Error(String(response.status));
    return response.arrayBuffer();
  }

  async function sendImage() {
    const choice = imageKey || imageChoices(tier)[0].key;
    setBusy(true);
    setNote("");
    try {
      const response = await fetch(imageUrl(choice));
      if (!response.ok) throw new Error(String(response.status));
      const result = await shareFile(`${choice}.png`, await response.arrayBuffer(), "image/png", planMessage(row, plan!, tier));
      setNote(result === "unsupported" ? "This browser cannot share files. Use Open image and save it." : result === "shared" ? "Shared." : "");
    } catch {
      setNote("Could not load the image. Check the internet connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function run(action: "share" | "download") {
    if (!plan) return;
    setBusy(true);
    setNote("");
    try {
      const bytes = await fetchPdf();
      if (action === "share") {
        const result = await shareFile(tierFileName(tier), bytes, "application/pdf", planMessage(row, plan!, tier));
        if (result === "unsupported") setNote("This browser cannot share files. Use Download or Send link instead.");
        else if (result === "shared") setNote("Shared.");
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
        a.download = tierFileName(tier);
        a.click();
        URL.revokeObjectURL(a.href);
      }
    } catch {
      setNote("Could not load the PDF. Check the internet connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-2" aria-labelledby="plan-heading">
      <h3 id="plan-heading" className="flex items-center gap-2 text-sm font-medium"><FileText size={16} className="text-accent" aria-hidden />Plans to send</h3>
      <label className="grid gap-1 text-sm text-muted">Plan sheet to send (Hindi and English, one page)
        <select className="control text-ink" value={tierKey} onChange={(e) => { setTierKey(e.target.value); setImageKey(""); setNote(""); }}>
          {TIERS.map((t) => <option key={t.key} value={t.key}>{t.label}: {t.price}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm text-muted">Sample website for this business
        <select className="control text-ink" value={key} onChange={(e) => { setKey(e.target.value); setNote(""); }}>
          <option value="">Choose a sample…</option>
          {PLANS.map((p) => <option key={p.key} value={p.key}>{p.label}{p.key === (suggested?.key ?? "general") ? " (suggested)" : ""}</option>)}
        </select>
      </label>
      {!suggested && key === "general" && <p className="text-sm text-muted">No sample matches this business type, so the general plans are chosen. Pick a closer one if you can.</p>}
      {plan && (
        <div className="flex flex-wrap gap-2">
          {canShareFiles() && (
            <button className="btn-primary" disabled={busy} onClick={() => void run("share")}><Share2 size={16} aria-hidden />Send file</button>
          )}
          {row.mobile && !blocked && (
            <a className="btn" href={planWhatsappUrl(row, plan, tier)} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden />Send link on WhatsApp</a>
          )}
          <CopyButton text={planMessage(row, plan, tier)} label="Copy message" />
          <CopyButton text={FOLLOW_UP.replaceAll("{name}", () => row.name)} label="Copy follow-up" />
          <button className="btn" disabled={busy} onClick={() => void run("download")}><Download size={16} aria-hidden />Download</button>
          <a className="btn" href={tierUrl(tier)} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden />Open</a>
        </div>
      )}
      {plan && (
        <div className="grid gap-2">
          <label className="grid gap-1 text-sm text-muted">Image to send (English and Hindi)
            <select className="control text-ink" value={imageKey || imageChoices(tier)[0].key} onChange={(e) => setImageKey(e.target.value)}>
              {imageChoices(tier).map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            {canShareFiles() && <button className="btn-primary" disabled={busy} onClick={() => void sendImage()}><Share2 size={16} aria-hidden />Send image</button>}
            <a className="btn" href={imageUrl(imageKey || imageChoices(tier)[0].key)} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden />Open image</a>
          </div>
        </div>
      )}
      {plan && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted">See the message</summary>
          <pre className="mt-1 whitespace-pre-wrap break-words rounded-lg border border-line bg-bg p-3 font-sans text-sm">{planMessage(row, plan, tier)}</pre>
        </details>
      )}
      <p className="min-h-5 text-sm text-muted" role="status">{busy ? "Loading the PDF…" : note}</p>
    </section>
  );
}
