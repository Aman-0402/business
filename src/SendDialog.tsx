import { useEffect, useMemo, useRef } from "react";
import { Download, Share2 } from "lucide-react";
import { today } from "./data.js";
import { makeReport, slug } from "./intern.js";
import { canShareFiles, shareFile } from "./share.js";
import type { Intern, Store } from "./types";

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

  const finish = (how: string) => { onSent(`Report ${how}: ${ids.length} leads updated. Send the file to your admin.`); ref.current?.close(); };
  const share = async () => {
    const result = await shareFile(fileName, text, "application/json", `Report from ${meta.intern}: ${ids.length} leads updated`);
    if (result === "cancelled") return;
    if (result === "unsupported") onDownload(fileName, text, "application/json");
    finish(result === "shared" ? "shared" : "saved");
  };

  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-labelledby="send-title"
      onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="grid gap-4 p-5">
        <div>
          <h2 id="send-title" className="text-lg font-semibold">Send to admin</h2>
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
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={!ids.length} onClick={() => { onDownload(fileName, text, "application/json"); finish("saved"); }}>
            <Download size={16} aria-hidden />Download file
          </button>
          {canShareFiles() && <button className="btn" disabled={!ids.length} onClick={() => void share()}><Share2 size={16} aria-hidden />Share (WhatsApp, email)</button>}
          <button className="btn" onClick={() => ref.current?.close()}>Close</button>
        </div>
      </div>
    </dialog>
  );
}
