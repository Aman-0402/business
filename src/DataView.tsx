import { useState, type DragEvent } from "react";
import { CheckCircle2, CircleDashed, Download, FileUp } from "lucide-react";
import type { Row } from "./types";
import { PLANNED } from "./ui";

export type Report = { file: string; changes: Record<string, { added: number; updated: number }> | null };

type Props = {
  rows: Row[];
  /** What the last Update data did, file by file. */
  report: Report[];
  onFiles: (files: File[]) => void;
  onDownload: (district: string) => void;
};

const when = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

/** One card per district: what is loaded, plus a file to add or take away. */
export default function DataView({ rows, report, onFiles, onDownload }: Props) {
  const [over, setOver] = useState(false);

  const stats = new Map<string, { state: string; n: number; gap: number; last: string }>();
  for (const p of PLANNED) for (const d of p.districts) stats.set(d, { state: p.state, n: 0, gap: 0, last: "" });
  for (const r of rows) {
    const s = stats.get(r.district) ?? { state: r.state, n: 0, gap: 0, last: "" };
    s.n++;
    if (r.websiteStatus !== "website") s.gap++;
    if (r.collectedAt > s.last) s.last = r.collectedAt;
    stats.set(r.district, s);
  }
  const districts = [...stats].sort(([a, x], [b, y]) => Number(y.n > 0) - Number(x.n > 0) || x.state.localeCompare(y.state) || a.localeCompare(b));

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.name.endsWith(".json"));
    if (files.length) onFiles(files);
  };

  return (
    <div className="grid gap-5">
      <section aria-labelledby="add-heading"
        className={`panel grid justify-items-start gap-3 border-dashed p-5 ${over ? "border-accent bg-accent/8" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-accent/12 text-accent" aria-hidden><FileUp size={20} /></span>
          <div>
            <h2 id="add-heading" className="font-semibold">Add district files</h2>
            <p className="text-sm text-muted">
              Choose one or more files, or drop them here. New leads join the ones already here. Status and notes are kept.
            </p>
          </div>
        </div>
        <label className="btn-primary cursor-pointer focus-within:outline-2">
          <FileUp size={16} aria-hidden />Choose files
          <input type="file" accept=".json" multiple className="sr-only"
            onChange={(e) => { const files = Array.from(e.target.files ?? []); e.target.value = ""; if (files.length) onFiles(files); }} />
        </label>
        <p className="text-sm text-muted">
          Make the files on your computer with <code>npm run split</code>. They appear in <code>data/districts/</code>.
        </p>
      </section>

      {report.length > 0 && (
        <section aria-labelledby="report-heading" className="panel p-5">
          <h2 id="report-heading" className="font-semibold">Last update</h2>
          <ul className="mt-2 grid gap-2 text-sm">
            {report.map((r) => (
              <li key={r.file} className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-medium">{r.file}</span>
                {r.changes === null ? <span className="text-warn">Could not be read</span>
                  : Object.keys(r.changes).length === 0 ? <span className="text-muted">Nothing new</span>
                  : Object.entries(r.changes).map(([d, c]) => (
                    <span key={d} className="text-muted">{d}: {c.added} new, {c.updated} updated</span>
                  ))}
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {districts.map(([district, s]) => {
          const loaded = s.n > 0;
          return (
            <li key={district} className="panel grid content-start gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold leading-tight">{district}</h3>
                  <p className="text-sm text-muted">{s.state}</p>
                </div>
                <span className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${loaded ? "bg-accent/12 text-accent" : "border border-line text-muted"}`}>
                  {loaded ? <CheckCircle2 size={14} aria-hidden /> : <CircleDashed size={14} aria-hidden />}
                  {loaded ? "Loaded" : "Not loaded"}
                </span>
              </div>
              {loaded ? (
                <>
                  <p><span className="text-3xl font-semibold tabular-nums">{s.n.toLocaleString("en-IN")}</span>
                    <span className="ml-2 text-sm text-muted">leads</span></p>
                  <p className="text-sm text-muted">
                    {Math.round((s.gap / s.n) * 100)}% have no website of their own
                    {when(s.last) && <>. Last collected {when(s.last)}.</>}
                  </p>
                  <button className="btn justify-self-start" onClick={() => onDownload(district)}
                    title="Leads only. Use Back up in the menu to keep status and notes too.">
                    <Download size={16} aria-hidden />Download {district}.json
                  </button>
                </>
              ) : (
                <p className="text-sm text-muted">
                  No leads yet. Scrape it, split the file, then add it above.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
