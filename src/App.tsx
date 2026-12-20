import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ChevronLeft, ChevronRight, Menu, Moon, Search, Sun, Upload } from "lucide-react";
import {
  DEFAULT_MESSAGE, EMPTY, WEBSITE, importInto, mergeLeads, removeLead, selectRows, toCsv, toRows,
} from "./data.js";
import LeadPanel from "./LeadPanel";
import LeadTable from "./LeadTable";
import Overview from "./Overview";
import Sidebar from "./Sidebar";
import { readStore, writeStore } from "./storage.js";
import type { Crm, Row, Store } from "./types";
import { CATEGORY_LABELS, NO_FILTER, STATUS_LABELS, type Filter } from "./ui";

const KEY = "bokaro-leads";
const MESSAGE_KEY = "bokaro-leads-message";
const PAGE = 25;

/** Where leads were kept before IndexedDB. */
function loadOld(): Store {
  try {
    const old = localStorage.getItem(KEY);
    // EMPTY itself, so that nothing is written when there is nothing to move.
    return old ? { ...EMPTY, ...JSON.parse(old) } : EMPTY;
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
  const [store, setStore] = useState<Store>(EMPTY);
  const [ready, setReady] = useState(false);
  // What is already on disk, so it is not written back and tabs do not echo each other.
  const saved = useRef<Store>(EMPTY);
  const tabs = useRef<BroadcastChannel | null>(null);
  const [message, setMessage] = useState(() => localStorage.getItem(MESSAGE_KEY) ?? DEFAULT_MESSAGE);
  const [filter, setFilter] = useState(NO_FILTER);
  const [sort, setSort] = useState("best");
  const [page, setPage] = useState(0);
  const drawer = useRef<HTMLDialogElement>(null);
  const [summary, setSummary] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? "light");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("bokaro-leads-theme", theme);
    } catch {
      // Storage full: the theme just resets next visit.
    }
  }, [theme]);
  const [openId, setOpenId] = useState("");
  const [notice, setNotice] = useState({ text: "", bad: false });

  useEffect(() => {
    readStore()
      .then((found) => {
        if (found) saved.current = found as Store;
        setStore((found as Store | undefined) ?? loadOld());
        setReady(true);
      })
      // Not marked ready: saving now could overwrite leads that could not be read.
      .catch(() => setNotice({ text: "Browser storage could not be opened. Reload the page.", bad: true }));
  }, []);

  useEffect(() => {
    if (!ready || store === saved.current) return;
    saved.current = store;
    writeStore(store)
      .then(() => {
        localStorage.removeItem(KEY);
        tabs.current?.postMessage("saved");
      })
      .catch(() => setNotice({ text: "Browser storage is full. Download a backup now.", bad: true }));
  }, [store, ready]);

  useEffect(() => {
    try {
      localStorage.setItem(MESSAGE_KEY, message);
    } catch {
      // Storage full: the message just resets next visit.
    }
  }, [message]);

  const lastFile = useRef("");
  async function sync(force = false) {
    try {
      const res = await fetch("/leads.json", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const text = await res.text();
      if (!force && text === lastFile.current) return;
      const incoming = JSON.parse(text);
      lastFile.current = text;
      setStore((s) => mergeLeads(s, incoming) as Store);
    } catch {
      setNotice({ text: "Could not read data/leads.json.", bad: true });
    }
  }
  // data/leads.json is only served by the local dev server, never by the live site.
  // Picks up new leads while the scraper is still running.
  useEffect(() => {
    if (!import.meta.env.DEV || !ready) return;
    void sync();
    const timer = setInterval(() => void sync(), 30_000);
    return () => clearInterval(timer);
  }, [ready]);

  // Keeps a second tab from overwriting changes made in this one, and the reverse.
  useEffect(() => {
    const channel = new BroadcastChannel(KEY);
    tabs.current = channel;
    channel.onmessage = () => void readStore().then((found) => {
      saved.current = found as Store;
      setStore(found as Store);
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key === MESSAGE_KEY && e.newValue !== null) setMessage(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      channel.close();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  async function importFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    drawer.current?.close(); // so the result message is visible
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
  const apply = (next: Partial<Filter>) => {
    setFilter((f) => ({ ...f, ...next }));
    setPage(0);
    drawer.current?.close();
  };

  const all = toRows(store) as Row[];
  const rows = selectRows(all, filter, sort) as Row[];
  const open = all.find((r) => r.id === openId);
  const districts = [...new Set(all.map((r) => r.district))].sort();
  const scope = all.filter((r) => (!filter.category || r.category === filter.category)
    && (!filter.district || r.district === filter.district));
  const areas = [...new Set(scope.map((r) => r.area))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const filtered = JSON.stringify(filter) !== JSON.stringify(NO_FILTER);
  const title = filter.due ? "Follow-ups due" : filter.status ? STATUS_LABELS[filter.status] : "All leads";

  const sidebar = (
    <Sidebar all={all} filter={filter} apply={apply} canExport={rows.length > 0}
      onImport={importFile}
      onExport={() => { download("leads.csv", "\uFEFF" + toCsv(rows), "text/csv"); drawer.current?.close(); }}
      onBackup={() => { download("leads-backup.json", JSON.stringify(store), "application/json"); drawer.current?.close(); }}
      onReload={import.meta.env.DEV ? () => void sync(true) : undefined} />
  );

  if (!ready) return <p role="status" className="p-6 text-sm">{notice.text || "Loading leads..."}</p>;

  return (
    <div className="mx-auto max-w-[1600px] lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-3 my-3 ml-3 hidden h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl bg-side text-side-ink lg:block">{sidebar}</aside>
      <dialog ref={drawer} className="drawer lg:hidden" aria-label="Menu"
        onClick={(e) => e.target === drawer.current && drawer.current.close()}>
        {sidebar}
      </dialog>

      <main className="grid min-w-0 content-start gap-4 px-4 pb-8 lg:px-6">
        <header className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-b border-line bg-bg px-4 py-3 lg:-mx-6 lg:px-6">
          <button className="btn size-11 px-0 lg:hidden" aria-label="Open menu"
            onClick={() => drawer.current?.showModal()}><Menu size={18} aria-hidden /></button>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold leading-tight">{title}</h1>
            <p className="hidden text-sm text-muted sm:block">
              {filter.category ? CATEGORY_LABELS[filter.category] ?? filter.category : "All categories"}, {filter.district || districts.join(" and ") || "Bokaro"}
            </p>
          </div>
          <label className="control order-last flex w-full items-center gap-2 focus-within:border-accent sm:order-none sm:w-80">
            <Search size={16} className="text-muted" aria-hidden />
            <input className="w-full bg-transparent outline-none" type="search" aria-label="Search"
              placeholder="Search name, phone, notes" value={filter.search}
              onChange={(e) => apply({ search: e.target.value })} />
          </label>
          <button className="btn size-11 px-0 pointer-fine:size-9" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}>
            {theme === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          </button>
        </header>

        <p role="status" className={`text-sm empty:hidden ${notice.bad ? "text-warn" : "text-muted"}`}>{notice.text}</p>

        {all.length === 0 ? (
          <section className="panel p-8">
            <h2 className="text-lg font-semibold">No leads in this browser yet</h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Run <code>npm run scrape -- coaching</code> on your computer, then import
              the <code>data/leads.json</code> file it writes. The file stays in this browser and is not uploaded.
            </p>
            <label className="btn-primary mt-4 focus-within:outline-2">
              <Upload size={16} aria-hidden />Import leads
              <input type="file" accept=".json" className="sr-only" onChange={importFile} />
            </label>
          </section>
        ) : (
          <>
            <button className="btn justify-between lg:hidden" aria-expanded={summary} onClick={() => setSummary(!summary)}>
              <span>{scope.filter((r) => r.websiteStatus !== "website").length} of {scope.length} have no website</span>
              <span className="text-accent">{summary ? "Hide summary" : "Summary"}</span>
            </button>
            <div className={summary ? "" : "hidden lg:block"}>
              <Overview scope={scope} filter={filter} apply={apply} />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              {districts.length > 1 && (
                <select className="control" aria-label="District" value={filter.district}
                  onChange={(e) => apply({ district: e.target.value, area: "" })}>
                  <option value="">District: all</option>
                  {districts.map((d) => <option key={d}>{d}</option>)}
                </select>
              )}
              <select className="control" aria-label="Area" value={filter.area}
                onChange={(e) => apply({ area: e.target.value })}>
                <option value="">Area: all</option>
                {areas.map((a) => <option key={a}>{a}</option>)}
              </select>
              <select className="control" aria-label="Website" value={filter.website}
                onChange={(e) => apply({ website: e.target.value })}>
                <option value="">Website: all</option>
                {Object.entries(WEBSITE as Record<string, string>).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
              <select className="control" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="best">Sort: best leads</option>
                <option value="reviews">Sort: most reviews</option>
                <option value="area">Sort: area</option>
                <option value="name">Sort: name</option>
                <option value="followUp">Sort: follow-up date</option>
              </select>
              {filtered && <button className="btn" onClick={() => apply(NO_FILTER)}>Clear filters</button>}
            </div>

            {rows.length === 0 ? (
              <p className="panel p-6 text-sm">No leads match these filters.</p>
            ) : (
              <>
                <LeadTable rows={rows.slice(current * PAGE, (current + 1) * PAGE)} message={message}
                  onOpen={setOpenId} onChange={change} />
                <nav aria-label="Pages" className="flex items-center justify-between gap-3">
                  <p className="text-sm text-muted">
                    {current * PAGE + 1} to {Math.min((current + 1) * PAGE, rows.length)} of {rows.length}
                  </p>
                  <div className="flex gap-2">
                    <button className="btn" disabled={current === 0} onClick={() => setPage(current - 1)}>
                      <ChevronLeft size={16} aria-hidden />Previous
                    </button>
                    <button className="btn" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
                      Next<ChevronRight size={16} aria-hidden />
                    </button>
                  </div>
                </nav>
              </>
            )}
          </>
        )}
      </main>

      {open && (
        <LeadPanel key={open.id} row={open} message={message} onMessage={setMessage}
          onChange={(next) => change(open.id, next)}
          onRemove={() => { setStore((s) => removeLead(s, open.id) as Store); setOpenId(""); }}
          onClose={() => setOpenId("")} />
      )}
    </div>
  );
}
