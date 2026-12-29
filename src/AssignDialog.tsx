import { useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { UNREACHABLE, today } from "./data.js";
import { makeAssignment, slug } from "./intern.js";
import { canShareFiles, shareFile } from "./share.js";
import type { Row, Store } from "./types";

type Props = {
  rows: Row[]; store: Store; title: string;
  onDownload: (name: string, data: string, type: string) => void;
  onDone: (text: string) => void; onClose: () => void;
};

/** Admin: turn the filtered leads into one file for one intern. */
export default function AssignDialog({ rows, store, title, onDownload, onDone, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);
  const callable = rows.filter((r) => !UNREACHABLE.includes(r.status) && r.status !== "no need");
  const left = rows.length - callable.length;
  const ready = name.trim().length > 0 && callable.length > 0;

  const build = () => {
    const file = makeAssignment(store, callable.map((r) => r.id), name, title);
    return { file, text: JSON.stringify(file), fileName: `assignment-${slug(name)}-${today()}.json` };
  };
  const download = () => {
    const { text, fileName } = build();
    onDownload(fileName, text, "application/json");
    onDone(`Assignment file for ${name.trim()} saved: ${callable.length} leads. Send it to them.`);
    ref.current?.close();
  };
  const share = async () => {
    const { text, fileName } = build();
    const result = await shareFile(fileName, text, "application/json", `Your lead list: ${title}`);
    if (result === "cancelled") return;
    if (result === "unsupported") onDownload(fileName, text, "application/json");
    onDone(`Assignment file for ${name.trim()} ${result === "shared" ? "shared" : "saved"}: ${callable.length} leads.`);
    ref.current?.close();
  };

  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-labelledby="assign-title"
      onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="grid gap-4 p-5">
        <div>
          <h2 id="assign-title" className="text-lg font-semibold">Assign to an intern</h2>
          <p className="mt-1 text-sm text-muted">
            {callable.length.toLocaleString("en-IN")} leads: {title}.
            {left > 0 && ` ${left} marked do not contact, wrong number or closed are left out.`}
          </p>
        </div>
        <label className="grid gap-1 text-sm font-medium">Intern name
          <input className="control" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" placeholder="For example Riya Sen" />
        </label>
        <p className="text-sm text-muted">
          The file holds only these leads and their notes. When the intern opens it on the site, the dashboard shows
          only this list. Nothing is uploaded: you send the file yourself.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={!ready} onClick={download}><Download size={16} aria-hidden />Download file</button>
          {canShareFiles() && <button className="btn" disabled={!ready} onClick={() => void share()}><Share2 size={16} aria-hidden />Share</button>}
          <button className="btn" onClick={() => ref.current?.close()}>Cancel</button>
        </div>
      </div>
    </dialog>
  );
}
