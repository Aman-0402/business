import { useEffect, useState, type ChangeEvent } from "react";
import {
  DEFAULT_MESSAGE, EMPTY, STATUSES, WEBSITE, importInto, isDue, mergeLeads,
  removeLead, selectRows, toCsv, toRows,
} from "./data.js";
import LeadPanel, { telHref } from "./LeadPanel";
import type { Crm, Row, Store } from "./types";

const KEY = "bokaro-leads";
const MESSAGE_KEY = "bokaro-leads-message";
const PAGE = 50;
const NO_FILTER = { search: "", category: "", area: "", website: "", status: "", due: false };

function load(): Store {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
}

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function App() {
  const [store, setStore] = useState<Store>(load);
  const [message, setMessage] = useState(() => localStorage.getItem(MESSAGE_KEY) ?? DEFAULT_MESSAGE);
  const [filter, setFilter] = useState(NO_FILTER);
  const [sort, setSort] = useState("best");
  const [shown, setShown] = useState(PAGE);
  const [openId, setOpenId] = useState("");
  const [notice, setNotice] = useState({ text: "", bad: false });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
      localStorage.setItem(MESSAGE_KEY, message);
    } catch {
      setNotice({ text: "Browser storage is full. Download a backup now.", bad: true });
    }
  }, [store, message]);

  async function sync() {
    try {
      const res = await fetch("/leads.json", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const incoming = await res.json();
      setStore((s) => mergeLeads(s, incoming) as Store);
    } catch {
      setNotice({ text: "Could not read data/leads.json.", bad: true });
    }
  }
  // data/leads.json is only served by the local dev server, never by the live site.
  useEffect(() => { if (import.meta.env.DEV) void sync(); }, []);

  async function importFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const count = Object.keys(importInto(EMPTY, data).leads).length; // throws on a wrong file
      setStore((s) => importInto(s, data) as Store);
      setNotice({ text: `Imported ${count} leads from ${file.name}.`, bad: false });
    } catch {
      setNotice({ text: "That file could not be read. Choose leads.json or a backup from this dashboard.", bad: true });
    }
  }

  const change = (id: string, next: Crm) =>
    setStore((s) => ({ ...s, crm: { ...s.crm, [id]: { ...s.crm[id], ...next } } }));
  const apply = (next: Partial<typeof NO_FILTER>) => {
    setFilter((f) => ({ ...f, ...next }));
    setShown(PAGE);
  };

  const all = toRows(store) as Row[];
  const rows = selectRows(all, filter, sort) as Row[];
  const open = all.find((r) => r.id === openId);
  const noSite = all.filter((r) => r.websiteStatus !== "website");
  const due = all.filter((r) => isDue(r)).length;
  const areas = Object.entries(noSite.reduce<Record<string, number>>(
    (acc, r) => ({ ...acc, [r.area]: (acc[r.area] ?? 0) + 1 }), {},
  )).sort((a, b) => b[1] - a[1]);
  const unique = (key: "category" | "area") =>
    [...new Set(all.map((r) => r[key]))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const filtered = JSON.stringify(filter) !== JSON.stringify(NO_FILTER);

  const select = (key: "category" | "area" | "website", label: string, options: [string, string][]) => (
    <select className="control" aria-label={label} value={filter[key]} onChange={(e) => apply({ [key]: e.target.value })}>
      <option value="">{label}: all</option>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );

  const importButton = (className: string, label: string) => (
    <label className={`${className} focus-within:outline-2 focus-within:outline-accent`}>
      {label}<input type="file" accept=".json" className="sr-only" onChange={importFile} />
    </label>
  );

  const tab = (status: string, label: string, count: number) => (
    <button key={label} aria-pressed={filter.status === status && !filter.due}
      onClick={() => apply({ status, due: false })}
      className="min-h-11 shrink-0 cursor-pointer border-b-2 border-transparent px-3 text-sm text-muted first-letter:uppercase aria-pressed:border-accent aria-pressed:font-semibold aria-pressed:text-ink">
      {label} <span className="tabular-nums">{count}</span>
    </button>
  );

  const statusSelect = (row: Row) => (
    <select className="control" aria-label={`Status of ${row.name}`} value={row.status}
      onChange={(e) => change(row.id, { status: e.target.value })}>
      {STATUSES.map((s: string) => <option key={s}>{s}</option>)}
    </select>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12">
      <header className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <h1 className="text-xl font-semibold">Bokaro leads</h1>
          <p className="text-sm text-muted">
            {all.length} businesses, {noSite.length} without their own website
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {import.meta.env.DEV && <button className="btn" onClick={() => void sync()}>Reload data</button>}
          {importButton("btn", "Import")}
          <button className="btn" disabled={!rows.length}
            onClick={() => download("leads.csv", "﻿" + toCsv(rows), "text/csv")}>Export CSV</button>
          <button className="btn" disabled={!all.length}
            onClick={() => download("leads-backup.json", JSON.stringify(store), "application/json")}>Back up</button>
        </div>
      </header>

      <p role="status" className={`text-sm ${notice.bad ? "text-warn" : "text-muted"}`}>{notice.text}</p>

      {all.length === 0 ? (
        <section className="mt-6 rounded-xl border border-line bg-surface p-8">
          <h2 className="text-lg font-semibold">No leads in this browser yet</h2>
          <p className="mt-2 max-w-prose text-sm text-muted">
            Run <code>npm run scrape -- coaching</code> on your computer, then import
            the <code>data/leads.json</code> file it writes. The file stays in this browser and is not uploaded.
          </p>
          <div className="mt-4">{importButton("btn-primary", "Import leads")}</div>
        </section>
      ) : (
        <>
          <nav aria-label="Pipeline" className="flex overflow-x-auto border-b border-line">
            {tab("", "All", all.length)}
            {STATUSES.map((s: string) => tab(s, s, all.filter((r) => r.status === s).length))}
            <button aria-pressed={filter.due} onClick={() => apply({ due: !filter.due, status: "" })}
              className="ml-auto min-h-11 shrink-0 cursor-pointer border-b-2 border-transparent px-3 text-sm text-warn aria-pressed:border-warn aria-pressed:font-semibold">
              Follow-ups due <span className="tabular-nums">{due}</span>
            </button>
          </nav>

          <section aria-label="Leads without own website by area" className="flex items-center gap-2 overflow-x-auto py-3">
            <span className="shrink-0 text-sm text-muted">No website, by area:</span>
            {areas.map(([area, count]) => (
              <button key={area} className="btn shrink-0 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
                aria-pressed={filter.area === area}
                onClick={() => apply({ area: filter.area === area ? "" : area })}>
                {area} <span className="tabular-nums">{count}</span>
              </button>
            ))}
          </section>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <input className="control col-span-2 sm:w-64" type="search" aria-label="Search" placeholder="Search name, phone, notes"
              value={filter.search} onChange={(e) => apply({ search: e.target.value })} />
            {select("category", "Category", unique("category").map((c) => [c, c]))}
            {select("area", "Area", unique("area").map((a) => [a, a]))}
            {select("website", "Website", Object.entries(WEBSITE) as [string, string][])}
            <select className="control" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="best">Sort: best leads</option>
              <option value="area">Sort: area</option>
              <option value="name">Sort: name</option>
              <option value="followUp">Sort: follow-up date</option>
            </select>
            {filtered && <button className="btn" onClick={() => apply(NO_FILTER)}>Clear filters</button>}
          </div>

          <p className="py-3 text-sm text-muted">Showing {Math.min(shown, rows.length)} of {rows.length}</p>

          {rows.length === 0 ? (
            <p className="rounded-xl border border-line bg-surface p-6 text-sm">No leads match these filters.</p>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {rows.slice(0, shown).map((row) => (
                <li key={row.id} className="grid gap-2 p-3 md:grid-cols-[minmax(0,1fr)_9rem_14rem_11rem] md:items-center md:gap-4">
                  <div className="min-w-0">
                    <button className="block max-w-full cursor-pointer text-left font-medium hover:text-accent"
                      onClick={() => setOpenId(row.id)}>{row.name}</button>
                    <p className="truncate text-sm text-muted">{row.type || row.category}, {row.area}</p>
                    {(row.followUp || row.notes) && (
                      <p className="truncate text-sm">
                        {row.followUp && <span className={isDue(row) ? "text-warn" : "text-muted"}>Follow up {row.followUp}. </span>}
                        {row.notes}
                      </p>
                    )}
                  </div>
                  <p className={`text-sm ${row.websiteStatus === "website" ? "text-muted" : "font-medium"}`}>
                    {WEBSITE[row.websiteStatus]}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    {row.phone && row.status !== "do not contact"
                      ? <a className="link py-2 tabular-nums" href={telHref(row.phone)}>{row.phone}</a>
                      : <span className="text-muted">{row.phone || "No phone"}</span>}
                    <button className="btn" onClick={() => setOpenId(row.id)}>Details</button>
                  </div>
                  {statusSelect(row)}
                </li>
              ))}
            </ul>
          )}
          {shown < rows.length && (
            <button className="btn mt-4" onClick={() => setShown(shown + PAGE)}>Show more leads</button>
          )}
        </>
      )}

      {open && (
        <LeadPanel key={open.id} row={open} message={message} onMessage={setMessage}
          onChange={(next) => change(open.id, next)}
          onRemove={() => { setStore((s) => removeLead(s, open.id) as Store); setOpenId(""); }}
          onClose={() => setOpenId("")} />
      )}
    </main>
  );
}
