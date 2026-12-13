import { useEffect, useState, type ChangeEvent } from "react";
import { EMPTY, STATUSES, importInto, mergeLeads, toCsv } from "./data.js";

type Lead = {
  id: string; name: string; category: string; type: string; area: string; address: string;
  phone: string; mobile: string; website: string; websiteStatus: string;
  rating: number | null; sourceUrl: string;
};
type Crm = { status?: string; notes?: string };
type Store = { leads: Record<string, Lead>; crm: Record<string, Crm> };

const KEY = "bokaro-leads";
const field = "rounded border border-slate-300 bg-white px-2 py-1 text-sm";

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

const safeHref = (url: string) => (/^https?:\/\//i.test(url) ? url : undefined);

/** No website first: the best leads. */
const rank = (status: string) => ["none", "social", "website"].indexOf(status);

export default function App() {
  const [store, setStore] = useState<Store>(load);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState({ category: "", area: "", websiteStatus: "", status: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
    } catch {
      setError("Browser storage is full. Download a backup now.");
    }
  }, [store]);

  async function sync() {
    try {
      const res = await fetch("/leads.json", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const incoming = await res.json();
      setStore((s) => mergeLeads(s, incoming) as Store);
    } catch {
      setError("Could not read data/leads.json.");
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
      importInto(EMPTY, data); // throws on a wrong file before state changes
      setStore((s) => importInto(s, data) as Store);
      setError("");
    } catch {
      setError("Choose leads.json or a backup from this dashboard.");
    }
  }

  const update = (id: string, change: Crm) =>
    setStore((s) => ({ ...s, crm: { ...s.crm, [id]: { ...s.crm[id], ...change } } }));

  const all = Object.values(store.leads).map((l) => ({
    ...l,
    status: store.crm[l.id]?.status ?? "new",
    notes: store.crm[l.id]?.notes ?? "",
  }));
  const q = search.toLowerCase();
  const rows = all
    .filter((l) => `${l.name} ${l.address} ${l.phone}`.toLowerCase().includes(q))
    .filter((l) => Object.entries(filter).every(([k, v]) => !v || l[k as keyof typeof filter] === v))
    .sort((a, b) => rank(a.websiteStatus) - rank(b.websiteStatus) || (b.rating ?? 0) - (a.rating ?? 0));

  const select = (key: keyof typeof filter, label: string, options: string[]) => (
    <select className={field} aria-label={label} value={filter[key]}
      onChange={(e) => setFilter({ ...filter, [key]: e.target.value })}>
      <option value="">{label}: all</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
  const unique = (key: "category" | "area") => [...new Set(all.map((l) => l[key]))].sort();

  return (
    <main className="mx-auto max-w-7xl p-4 text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">
          Bokaro leads: {rows.length} of {all.length}
          <span className="ml-3 text-sm font-normal text-slate-600">
            {all.filter((l) => l.websiteStatus !== "website").length} without own website
          </span>
        </h1>
        <div className="flex flex-wrap gap-2">
          {import.meta.env.DEV && <button className={field} onClick={() => void sync()}>Reload data</button>}
          <button className={field}
            onClick={() => download("leads.csv", "﻿" + toCsv(rows), "text/csv")}>Export CSV</button>
          <button className={field}
            onClick={() => download("leads-backup.json", JSON.stringify(store), "application/json")}>Backup</button>
          <label className={`${field} cursor-pointer`}>
            Import<input type="file" accept=".json" className="sr-only" onChange={importFile} />
          </label>
        </div>
      </header>

      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}

      <div className="my-3 flex flex-wrap gap-2">
        <input className={field} type="search" placeholder="Search name, address, phone" aria-label="Search"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        {select("category", "Category", unique("category"))}
        {select("area", "Area", unique("area"))}
        {select("websiteStatus", "Website", ["none", "social", "website"])}
        {select("status", "Status", STATUSES)}
      </div>

      {all.length === 0 ? (
        <p>No data yet. Run <code>npm run scrape -- coaching</code>, then press Import and choose <code>data/leads.json</code>.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-300">
              <tr>{["Business", "Area", "Contact", "Website", "Rating", "Status", "Notes"].map((h) =>
                <th key={h} className="p-2">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id} className="border-b border-slate-200 align-top">
                  <td className="p-2">
                    <a className="font-medium underline" href={safeHref(l.sourceUrl)} target="_blank" rel="noreferrer">{l.name}</a>
                    <div className="text-slate-500">{l.type || l.category}</div>
                  </td>
                  <td className="p-2" title={l.address}>{l.area}</td>
                  <td className="whitespace-nowrap p-2">
                    {l.phone ? <a className="underline" href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}>{l.phone}</a> : "-"}
                    {l.mobile && l.status !== "do not contact" && (
                      <a className="ml-2 text-green-700 underline" href={`https://wa.me/91${l.mobile}`} target="_blank" rel="noreferrer">WhatsApp</a>
                    )}
                  </td>
                  <td className="p-2">
                    {l.websiteStatus === "none" ? "none" : (
                      <a className="underline" href={safeHref(l.website)} target="_blank" rel="noreferrer">{l.websiteStatus}</a>
                    )}
                  </td>
                  <td className="p-2">{l.rating ?? "-"}</td>
                  <td className="p-2">
                    <select className={field} aria-label={`Status of ${l.name}`} value={l.status}
                      onChange={(e) => update(l.id, { status: e.target.value })}>
                      {STATUSES.map((s: string) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <input className={`${field} w-48`} aria-label={`Notes for ${l.name}`} value={l.notes}
                      onChange={(e) => update(l.id, { notes: e.target.value })} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
