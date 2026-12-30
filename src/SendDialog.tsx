import { useEffect, useMemo, useRef } from "react";
import { Download, MessageCircle } from "lucide-react";
import { today } from "./data.js";
import { makeReport, slug } from "./intern.js";
import { canShareFiles, shareFile } from "./share.js";
import type { Intern, Store } from "./types";

/** The admin's WhatsApp number, where every report goes. */
export const ADMIN_WHATSAPP = "919852104967";
export const ADMIN_WHATSAPP_SHOWN = "+91 98521 04967";

type Props = {
  store: Store; meta: Intern;
  onDownload: (name: string, data: string, type: string) => void;
  onSent: (text: string) => void; onClose: () => void;
};

/** Intern: the report for the admin, as a file to download or share. */
export default function SendDialog({ store, meta, onDownload, onSent, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const report: any = useMemo(() => makeReport(store, meta), [store, meta]);
  const ids = Object.keys(report.updates);
  const tries = ids.reduce((n, id) => n + Math.max(0, (report.updates[id].attempts ?? 0) - (report.base[id]?.attempts ?? 0)), 0);
  const remarks = ids.filter((id) => report.updates[id].notes && report.updates[id].notes !== report.base[id]?.notes).length;
  const fileName = `report-${slug(meta.intern)}-${today()}.json`;
  const text = JSON.stringify(report);

  // A short paragraph that travels with the file, so the admin knows what it is before opening it.
  const summary =
    `Report from ${meta.intern}\n` +
    `List: ${meta.title || "assigned leads"}\n\n` +
    `Leads updated: ${ids.length}\nCalls not picked up: ${tries}\nRemarks written: ${remarks}\nNew businesses added: ${report.newLeads.length}\n\n` +
    `The file ${fileName} is attached. Open Intern reports in the dashboard and add it.`;
  const chatUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(summary)}`;

  const finish = (how: string) => { onSent(`Report ${how}: ${ids.length} leads updated. Send the file to your admin.`); ref.current?.close(); };
  const share = async () => {
    const result = await shareFile(fileName, text, "application/json", summary);
    if (result === "cancelled") return;
    if (result === "unsupported") { onDownload(fileName, text, "application/json"); window.open(chatUrl, "_blank", "noopener"); }
    finish(result === "shared" ? "shared" : "saved");
  };
  // No share sheet (a laptop): save the file and open the admin's chat with the paragraph ready, then attach the file there.
  const viaChat = () => { onDownload(fileName, text, "application/json"); window.open(chatUrl, "_blank", "noopener"); finish("saved and the admin chat opened. Attach the file there"); };

  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-labelledby="send-title"
      onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="grid gap-4 p-5">
        <div>
          <h2 id="send-title" className="text-lg font-semibold">Send to admin on WhatsApp</h2>
          <p className="mt-1 text-sm text-muted">One file with everything you did on {meta.title || "your list"}.</p>
        </div>
        {ids.length === 0 ? (
          <p className="text-sm">Nothing to send yet. Change a status or add a remark first.</p>
        ) : (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="panel p-3"><dt className="text-muted">Leads updated</dt><dd className="text-xl font-semibold tabular-nums">{ids.length}</dd></div>
            <div className="panel p-3"><dt className="text-muted">Calls not picked up</dt><dd className="text-xl font-semibold tabular-nums">{tries}</dd></div>
            <div className="panel p-3"><dt className="text-muted">Remarks written</dt><dd className="text-xl font-semibold tabular-nums">{remarks}</dd></div>
            <div className="panel p-3"><dt className="text-muted">New leads added</dt><dd className="text-xl font-semibold tabular-nums">{report.newLeads.length}</dd></div>
          </dl>
        )}
        {ids.length > 0 && (
          <div className="rounded-lg border border-line bg-bg p-3 text-sm">
            <p className="font-medium">What the admin will see on WhatsApp</p>
            <p className="mt-1 whitespace-pre-line text-muted">{summary}</p>
          </div>
        )}
        <p className="text-sm text-muted">
          Goes to the admin on WhatsApp, <b className="text-ink">{ADMIN_WHATSAPP_SHOWN}</b>. WhatsApp cannot attach a file by itself,
          so {canShareFiles() ? "your phone opens its share list: choose WhatsApp, then the admin's chat, and press send." : "the file is saved and the admin's chat opens: attach the saved file there (paperclip, then Document)."}
        </p>
        <div className="flex flex-wrap gap-2">
          {canShareFiles() ? (
            <button className="btn-primary min-h-12 text-base" disabled={!ids.length} onClick={() => void share()}>
              <MessageCircle size={18} aria-hidden />Send to admin on WhatsApp
            </button>
          ) : (
            <button className="btn-primary min-h-12 text-base" disabled={!ids.length} onClick={viaChat}>
              <MessageCircle size={18} aria-hidden />Send to admin on WhatsApp
            </button>
          )}
          {canShareFiles() && (
            <a className="btn" href={chatUrl} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden />Open admin chat only</a>
          )}
          <button className="btn" disabled={!ids.length} onClick={() => { onDownload(fileName, text, "application/json"); finish("saved"); }}>
            <Download size={16} aria-hidden />Download file
          </button>
          <button className="btn" onClick={() => ref.current?.close()}>Close</button>
        </div>
      </div>
    </dialog>
  );
}
