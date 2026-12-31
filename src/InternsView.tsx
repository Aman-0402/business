import { useMemo, useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { forgetIntern, internNames, readAssigned, writeAssigned } from "./assigned.js";
import type { Row } from "./types";

type Props = {
  rows: Row[];
  /** Takes the admin to the leads, where the Assign to intern button is. */
  onAssign: () => void;
};

type File = { at: string; count: number; title: string; ids?: string[]; no?: number; taskName?: string };

const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** What each intern was given (leads, areas, dates) and how far they got. Remembered in this browser. */
export default function InternsView({ rows, onAssign }: Props) {
  const [assigned, setAssigned] = useState(() => readAssigned());
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const names = internNames(assigned) as string[];
  /** How many of these leads have moved on from New, and how many are interested or further. */
  const progress = (ids: string[]) => {
    const found = ids.map((id) => byId.get(id)).filter(Boolean) as Row[];
    return {
      here: found.length,
      worked: found.filter((r) => r.status !== "new").length,
      interested: found.filter((r) => ["interested", "meeting set", "demo sent", "proposal sent", "won", "building", "delivered", "paid"].includes(r.status)).length,
    };
  };
  const forget = (name: string) => {
    if (!window.confirm(`Forget ${name} and the list of leads given? The files you already sent stay with them.`)) return;
    const next = forgetIntern(assigned, name);
    writeAssigned(next);
    setAssigned(next);
  };

  return (
    <section className="grid gap-4" aria-label="Interns and tasks">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="max-w-2xl text-sm text-muted">
          Every file you give an intern is noted here: the leads, the areas and the date. Their results show once you add their report under Intern reports.
          This list is kept in this browser only. Backup does not include it.
        </p>
        <button className="btn-primary" onClick={onAssign}><UserPlus size={16} aria-hidden />Give more leads</button>
      </div>

      {names.length === 0 && (
        <section className="panel p-8 text-center">
          <h2 className="text-lg font-semibold">No interns yet</h2>
          <p className="mt-1 text-muted">Filter some leads, press Assign to intern under the filters, and the intern appears here.</p>
        </section>
      )}

      {names.map((name) => {
        const info = assigned[name] as { ids: string[]; files: File[] };
        const all = progress(info.ids);
        return (
          <article key={name} className="panel grid gap-3 p-4">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">{name}</h2>
                <p className="text-sm text-muted">{info.files.length} {info.files.length === 1 ? "file" : "files"}, last on {date(info.files.at(-1)!.at)}</p>
              </div>
              <button className="btn" onClick={() => forget(name)} aria-label={`Forget ${name}`}><Trash2 size={16} aria-hidden />Forget</button>
            </header>
            <dl className="grid grid-cols-3 gap-2 text-center">
              {[["Leads given", info.ids.length], ["Worked on", all.worked], ["Interested or further", all.interested]].map(([label, n]) => (
                <div key={label as string} className="rounded-lg border border-line bg-bg p-2">
                  <dd className="text-xl font-semibold tabular-nums">{(n as number).toLocaleString("en-IN")}</dd>
                  <dt className="text-xs text-muted">{label}</dt>
                </div>
              ))}
            </dl>
            <ul className="grid gap-1 text-sm">
              {[...info.files].reverse().map((f, i) => {
                const p = f.ids ? progress(f.ids) : null;
                return (
                  <li key={f.at + i} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-md px-2 py-1.5 odd:bg-bg">
                    <span><b>{f.no ? `Task ${f.no}${f.taskName ? `: ${f.taskName}` : ""}` : date(f.at)}</b>, {date(f.at)}: {f.title || "No filter, all leads"}</span>
                    <span className="text-muted">{f.count.toLocaleString("en-IN")} leads{p ? `, ${p.worked} worked on` : ""}</span>
                  </li>
                );
              })}
            </ul>
          </article>
        );
      })}
    </section>
  );
}
