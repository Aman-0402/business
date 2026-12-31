import { useState, type ChangeEvent } from "react";
import { AlertTriangle, Check, FileUp } from "lucide-react";
import { applyReport, isReport, reviewReport } from "./intern.js";
import type { Store } from "./types";
import { STATUS_LABELS } from "./ui";

// The review comes from plain JavaScript (src/intern.js), so its shape is described there.
type Review = any;
type Row2 = any;
type Item = { key: string; file: string; report: any; review: Review; ticked: Set<string>; added: number | null };

const when = (iso: string) => (iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "unknown");
const label = (s: string) => STATUS_LABELS[s] ?? s;

type Props = { store: Store; onApply: (next: Store, text: string) => void };

/** Admin: read what interns did, tick what to keep, then add it to the data. Nothing changes until you press the button. */
export default function ReportsView({ store, onApply }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [bad, setBad] = useState<string[]>([]);

  async function load(files: File[]) {
    const next: Item[] = [];
    const rejected: string[] = [];
    for (const file of files) {
      try {
        const report = JSON.parse(await file.text());
        if (!isReport(report)) throw new Error();
        const review = reviewReport(store, report);
        // Everything is ticked except leads the admin changed meanwhile and leads that cannot be placed.
        const ticked = new Set(review.rows.filter((r: Row2) => r.known && !r.same && !r.conflict).map((r) => r.id));
        next.push({ key: `${file.name}-${file.size}-${Date.now()}`, file: file.name, report, review, ticked, added: null });
      } catch {
        rejected.push(file.name);
      }
    }
    setItems((old) => [...old, ...next]);
    setBad(rejected);
  }
  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length) void load(files);
  };
  const toggle = (key: string, id: string) => setItems((all) => all.map((it) => {
    if (it.key !== key) return it;
    const ticked = new Set(it.ticked);
    if (!ticked.delete(id)) ticked.add(id);
    return { ...it, ticked };
  }));
  const setAll = (key: string, on: boolean) => setItems((all) => all.map((it) => it.key !== key ? it
    : { ...it, ticked: new Set(on ? it.review.rows.filter((r: Row2) => r.known && !r.same).map((r: Row2) => r.id) : []) }));

  function add(it: Item) {
    const next = applyReport(store, it.report, it.ticked) as Store;
    const n = it.ticked.size;
    // Review again against the new data, so a lead that is now added shows as already there.
    setItems((all) => all.map((x) => x.key === it.key ? { ...x, added: n, review: reviewReport(next, it.report), ticked: new Set() } : x));
    onApply(next, `Added ${n} ${n === 1 ? "lead" : "leads"} from ${it.report.intern || "an intern"}.`);
  }

  return (
    <div className="grid gap-4">
      <section className="panel grid gap-3 p-5">
        <h2 className="text-lg font-semibold">Intern reports</h2>
        <p className="max-w-prose text-sm text-muted">
          Choose the report files your interns sent. You first see what each one did and wrote. Nothing is added to
          your data until you press <b>Add to my data</b> on a report.
        </p>
        <label className="btn-primary w-fit cursor-pointer focus-within:outline-2">
          <FileUp size={16} aria-hidden />Choose report files
          <input type="file" accept=".json" multiple className="sr-only" onChange={onInput} />
        </label>
        {bad.length > 0 && <p role="alert" className="text-sm text-warn">Not an intern report: {bad.join(", ")}.</p>}
      </section>

      {items.map((it) => {
        const { stats, rows } = it.review;
        const shown = rows.filter((r: Row2) => r.known);
        const byTask = new Map<string, number>();
        for (const r of rows as Row2[]) if (r.known && !r.same && r.task) byTask.set(r.task, (byTask.get(r.task) ?? 0) + 1);
        const status = (Object.entries(stats.byStatus) as [string, number][]).sort((a, b) => b[1] - a[1]);
        return (
          <section key={it.key} className="panel grid gap-4 p-5" aria-label={`Report from ${it.report.intern}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">{it.report.intern || "Unknown intern"}</h3>
                <p className="text-sm text-muted">{it.report.title}. Sent {when(it.report.createdAt)}, last call {when(stats.lastAt)}.</p>
                <p className="text-xs text-muted">{it.file}</p>
              </div>
              {it.added !== null && <p className="flex items-center gap-1 text-sm text-accent"><Check size={16} aria-hidden />Added {it.added}</p>}
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {([["Leads changed", stats.changed], ["Not picked up", stats.tries], ["Remarks", stats.remarks], ["New businesses", stats.newLeads]] as const).map(([k, v]) => (
                <div key={k} className="rounded-lg border border-line p-3"><dt className="text-muted">{k}</dt><dd className="text-xl font-semibold tabular-nums">{v}</dd></div>
              ))}
            </dl>
            {byTask.size > 0 && (
              <p className="text-sm">By task: {[...byTask].map(([t, n]) => `${t} (${n})`).join(", ")}.</p>
            )}
            {status.length > 0 && (
              <p className="text-sm">Outcomes: {status.map(([s, n]) => `${label(s)} ${n}`).join(", ")}.</p>
            )}
            {(stats.conflicts > 0 || stats.alreadyThere > 0 || stats.unknown > 0 || stats.edits > 0) && (
              <ul className="grid gap-1 text-sm text-muted">
                {stats.conflicts > 0 && <li className="flex items-center gap-1 text-warn"><AlertTriangle size={14} aria-hidden />{stats.conflicts} changed by you since the assignment. Not ticked: check them.</li>}
                {stats.alreadyThere > 0 && <li>{stats.alreadyThere} already match your data.</li>}
                {stats.unknown > 0 && <li>{stats.unknown} are not in your data (deleted) and are skipped.</li>}
                {stats.edits > 0 && <li>{stats.edits} have corrected details (name, phone, website or address).</li>}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button className="btn-primary" disabled={it.ticked.size === 0} onClick={() => add(it)}>Add to my data ({it.ticked.size})</button>
              <button className="btn" onClick={() => setAll(it.key, true)}>Tick all</button>
              <button className="btn" onClick={() => setAll(it.key, false)}>Untick all</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[44rem] text-left text-sm">
                <thead className="text-muted"><tr>
                  <th className="w-10 py-2"><span className="sr-only">Add</span></th><th className="py-2">Business</th><th>Status</th><th>Remark</th><th>Follow up</th><th>Tries</th>
                </tr></thead>
                <tbody>
                  {shown.map((r: Row2) => (
                    <tr key={r.id} className="border-t border-line align-top">
                      <td className="py-2">
                        <input type="checkbox" className="size-5" aria-label={`Add ${r.name}`} disabled={r.same}
                          checked={it.ticked.has(r.id)} onChange={() => toggle(it.key, r.id)} />
                      </td>
                      <td className="py-2 pr-3">
                        <p className="font-medium">{r.name}{r.isNew && <span className="ml-2 rounded bg-line px-1.5 text-xs">new</span>}{r.task && <span className="ml-2 rounded bg-line px-1.5 text-xs">{r.task}</span>}</p>
                        <p className="text-muted">{[r.area, r.phone].filter(Boolean).join(", ")}</p>
                        {r.edit && <p className="text-muted">Fixed: {Object.entries(r.edit).map(([k, v]) => `${k} ${v}`).join(", ")}</p>}
                        {r.conflict && <p className="flex items-center gap-1 text-warn"><AlertTriangle size={14} aria-hidden />You changed this too (now {label(r.before.status)})</p>}
                        {r.same && <p className="text-muted">Already in your data</p>}
                      </td>
                      <td className="py-2 pr-3">{r.before.status !== r.after.status ? <>{label(r.before.status)} <span aria-hidden>→</span><span className="sr-only"> changed to </span> <b>{label(r.after.status)}</b></> : label(r.after.status)}</td>
                      <td className="max-w-72 py-2 pr-3 break-words">{r.after.notes || <span className="text-muted">None</span>}</td>
                      <td className="py-2 pr-3 tabular-nums">{r.after.followUp || <span className="text-muted">None</span>}</td>
                      <td className="py-2 tabular-nums">{r.after.attempts || ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
