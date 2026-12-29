import { useState } from "react";
import { Download, ExternalLink, FileText, MessageCircle, Share2 } from "lucide-react";
import CopyButton from "./CopyButton";
import { PLANS, planByKey, planFileName, planFor, planMessage, planUrl, planWhatsappUrl } from "./plans.js";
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
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const plan = planByKey(key);
  const blocked = UNREACHABLE.includes(row.status);

  async function fetchPdf() {
    const response = await fetch(planUrl(plan!));
    if (!response.ok) throw new Error(String(response.status));
    return response.arrayBuffer();
  }

  async function run(action: "share" | "download") {
    if (!plan) return;
    setBusy(true);
    setNote("");
    try {
      const bytes = await fetchPdf();
      if (action === "share") {
        const result = await shareFile(planFileName(plan), bytes, "application/pdf", planMessage(row, plan));
        if (result === "unsupported") setNote("This browser cannot share files. Use Download or Send link instead.");
        else if (result === "shared") setNote("Shared.");
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
        a.download = planFileName(plan);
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
      <h3 id="plan-heading" className="flex items-center gap-2 text-sm font-medium"><FileText size={16} className="text-accent" aria-hidden />Website plans PDF</h3>
      <label className="grid gap-1 text-sm text-muted">Plan for this business
        <select className="control text-ink" value={key} onChange={(e) => { setKey(e.target.value); setNote(""); }}>
          <option value="">Choose a plan…</option>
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
            <a className="btn" href={planWhatsappUrl(row, plan)} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden />Send link on WhatsApp</a>
          )}
          <CopyButton text={planMessage(row, plan)} label="Copy message" />
          <button className="btn" disabled={busy} onClick={() => void run("download")}><Download size={16} aria-hidden />Download</button>
          <a className="btn" href={planUrl(plan)} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden />Open</a>
        </div>
      )}
      {plan && (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted">See the message</summary>
          <pre className="mt-1 whitespace-pre-wrap break-words rounded-lg border border-line bg-bg p-3 font-sans text-sm">{planMessage(row, plan)}</pre>
        </details>
      )}
      <p className="min-h-5 text-sm text-muted" role="status">{busy ? "Loading the PDF…" : note}</p>
    </section>
  );
}
