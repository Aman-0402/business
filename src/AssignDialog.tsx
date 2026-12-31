import { useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { UNREACHABLE, today } from "./data.js";
import { makeAssignment, slug } from "./intern.js";
import { givenTo, givenToOthers, internNames, nextTaskNo, readAssigned, recordAssigned, writeAssigned } from "./assigned.js";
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
  const [typed, setTyped] = useState("");
  const [picked, setPicked] = useState("");
  const [taskName, setTaskName] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);
  const [assigned, setAssigned] = useState(() => readAssigned());
  const [skipMine, setSkipMine] = useState(true);
  const [skipOthers, setSkipOthers] = useState(true);
  const names = internNames(assigned) as string[];
  // Old intern (pick from the list) or new intern (type a name). With nobody yet, only "new" makes sense.
  const [mode, setMode] = useState<"old" | "new">(names.length > 0 ? "old" : "new");
  const name = mode === "old" ? picked : typed;
  const taskNo = nextTaskNo(assigned, name) as number;
  const reachable = rows.filter((r) => !UNREACHABLE.includes(r.status));
  const left = rows.length - reachable.length;
  const mine = givenTo(assigned, name) as Set<string>;
  const others = givenToOthers(assigned, name) as Set<string>;
  const callable = reachable.filter((r) => !(skipMine && mine.has(r.id)) && !(skipOthers && others.has(r.id)));
  const alreadyMine = reachable.filter((r) => mine.has(r.id)).length;
  const alreadyOthers = reachable.filter((r) => !mine.has(r.id) && others.has(r.id)).length;
  const known = names.some((n) => n.toLowerCase() === name.trim().toLowerCase());
  const typedKnown = mode === "new" && known;
  const ready = name.trim().length > 0 && callable.length > 0;
  const remember = () => {
    const next = recordAssigned(assigned, name, callable.map((r) => r.id), title, new Date(), taskName.trim());
    writeAssigned(next);
    setAssigned(next);
  };

  const build = () => {
    const file = makeAssignment(store, callable.map((r) => r.id), name, title, new Date(), { no: taskNo, name: taskName });
    return { file, text: JSON.stringify(file), fileName: `assignment-${slug(name)}-${today()}.json` };
  };
  const download = () => {
    const { text, fileName } = build();
    onDownload(fileName, text, "application/json");
    remember();
    onDone(`Assignment file for ${name.trim()} saved: ${callable.length} leads. Send it to them.`);
    ref.current?.close();
  };
  const share = async () => {
    const { text, fileName } = build();
    const result = await shareFile(fileName, text, "application/json", `Your lead list: ${title}`);
    if (result === "cancelled") return;
    if (result === "unsupported") onDownload(fileName, text, "application/json");
    remember();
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
            {callable.length.toLocaleString("en-IN")} new leads in this file: {title}.
            {left > 0 && ` ${left} marked do not contact, wrong number or closed are left out.`}
          </p>
        </div>
        <div className="grid gap-2">
          <div role="tablist" aria-label="Which intern" className="grid grid-cols-2 gap-1 rounded-lg bg-bg p-1 text-sm font-medium">
            {([["old", `Old intern${names.length ? ` (${names.length})` : ""}`], ["new", "New intern"]] as const).map(([key, text]) => (
              <button key={key} role="tab" type="button" aria-selected={mode === key} disabled={key === "old" && names.length === 0}
                className={`min-h-11 rounded-md px-3 disabled:opacity-40 ${mode === key ? "bg-surface text-ink shadow-sm" : "text-muted"}`}
                onClick={() => setMode(key)}>{text}</button>
            ))}
          </div>
          {mode === "old" ? (
            <label className="grid gap-1 text-sm font-medium">Choose the intern
              <select className="control" value={picked} onChange={(e) => setPicked(e.target.value)}>
                <option value="">Pick a name</option>
                {names.map((n) => <option key={n} value={n}>{n} ({assigned[n].files.length} {assigned[n].files.length === 1 ? "task" : "tasks"}, {assigned[n].ids.length.toLocaleString("en-IN")} leads)</option>)}
              </select>
            </label>
          ) : (
            <label className="grid gap-1 text-sm font-medium">New intern name
              <input className="control" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" placeholder="For example Riya Sen" />
            </label>
          )}
        </div>
        {typedKnown && <p className="text-sm text-warn">{name.trim()} is already an intern. This file will be their Task {taskNo}. Use the Old intern tab to be sure.</p>}
        <label className="grid gap-1 text-sm font-medium">Name for this task (optional)
          <input className="control" value={taskName} onChange={(e) => setTaskName(e.target.value.slice(0, 60))} autoComplete="off" placeholder="For example Kanpur chemists" />
          <span className="text-sm font-normal text-muted">{name.trim() ? `This will be Task ${taskNo} for ${name.trim()}.` : "The intern sees it on a tab: Task 1, Task 2 and so on."}</span>
        </label>
        {known && (
          <p className="text-sm text-muted">
            {name.trim()} already has {mine.size.toLocaleString("en-IN")} leads from you. This file is added as a new task on their phone, and their earlier work stays.
          </p>
        )}
        {(alreadyMine > 0 || alreadyOthers > 0) && (
          <div className="grid gap-1 text-sm">
            {alreadyMine > 0 && (
              <label className="flex items-center gap-2"><input type="checkbox" checked={skipMine} onChange={(e) => setSkipMine(e.target.checked)} />
                Leave out {alreadyMine.toLocaleString("en-IN")} leads already given to {name.trim()}</label>
            )}
            {alreadyOthers > 0 && (
              <label className="flex items-center gap-2"><input type="checkbox" checked={skipOthers} onChange={(e) => setSkipOthers(e.target.checked)} />
                Leave out {alreadyOthers.toLocaleString("en-IN")} leads given to another intern</label>
            )}
          </div>
        )}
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
