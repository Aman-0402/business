import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { ChevronLeft, ChevronRight, Menu, Moon, PhoneCall, Search, Sun, Upload } from "lucide-react";
import {
  DEFAULT_MESSAGE, EMPTY, WEBSITE, UNREACHABLE, bulkChange, countByDistrict, districtFile, importInto, isDue, mergeLeads, removeLead, selectRows, toCsv, toJson, toRows, today as today_,
} from "./data.js";
import BulkBar from "./BulkBar";
import { BRAND, logoPng } from "./brand.js";
import CallMode from "./CallMode";
import DataView, { type Report } from "./DataView";
import FilterBar from "./FilterBar";
import LeadPanel from "./LeadPanel";
import LeadTable from "./LeadTable";
import Overview from "./Overview";
import Presets from "./Presets";
import Sidebar from "./Sidebar";
import TodayView from "./TodayView";
import { readStore, writeStore } from "./storage.js";
import type { Crm, Row, Store } from "./types";
import { CATEGORY_LABELS, exportName, NO_FILTER, STATUS_LABELS, type Filter } from "./ui";

const CALL_QUEUE = 200;
const CONFIRM_ABOVE = 10;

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

function download(name: string, data: string | Uint8Array, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data as BlobPart], { type }));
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
  const [screen, setScreen] = useState<"today" | "leads" | "data">("leads");
  const [report, setReport] = useState<Report[]>([]);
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
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [callIds, setCallIds] = useState<string[] | null>(null);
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

  /** Adds one or more files (leads.json, a district file or a backup) to what is already here. */
  async function importFiles(files: File[]) {
    drawer.current?.close(); // so the result message is visible
    let next = store;
    const parsed: unknown[] = [];
    const lines: Report[] = [];
    for (const file of files) {
      try {
        const data = JSON.parse(await file.text());
        const merged = importInto(next, data) as Store; // throws on a wrong file
        lines.push({ file: file.name, changes: countByDistrict(next, merged) });
        parsed.push(data);
        next = merged;
      } catch {
        lines.push({ file: file.name, changes: null });
      }
    }
    if (parsed.length) setStore((s) => parsed.reduce<Store>((acc, data) => importInto(acc, data) as Store, s));
    setReport(lines);
    const text = lines.map((l) => {
      if (!l.changes) return `${l.file} could not be read.`;
      const parts = Object.entries(l.changes).map(([d, c]) => `${d} ${c.added} new, ${c.updated} updated`);
      return `${l.file}: ${parts.join(", ") || "nothing new"}.`;
    }).join(" ");
    setNotice({
      text: parsed.length
        ? `${text} ${Object.keys(next.leads).length.toLocaleString("en-IN")} leads in total.`
        : `${text} Choose leads.json, a district file or a backup from this dashboard.`,
      bad: parsed.length === 0,
    });
  }
  function importFromInput(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length) void importFiles(files);
  }

  const change = (id: string, next: Crm) =>
    setStore((s) => ({ ...s, crm: bulkChange(s.crm, [id], next) }));
  const clearSelection = () => setSelected((s) => (s.size ? new Set() : s));
  const apply = (next: Partial<Filter>) => {
    setFilter((f) => ({ ...f, ...next }));
    setPage(0);
    clearSelection();
    drawer.current?.close();
  };

  const all = useMemo(() => toRows(store) as Row[], [store]);
  const rows = useMemo(() => selectRows(all, filter, sort) as Row[], [all, filter, sort]);
  // The same filters minus one, so the summary can still show that one's other choices.
  const forWebsite = useMemo(() => selectRows(all, { ...filter, website: "" }) as Row[], [all, filter]);
  const forCategory = useMemo(() => selectRows(all, { ...filter, category: "", website: "" }) as Row[], [all, filter]);
  const forArea = useMemo(() => selectRows(all, { ...filter, area: "" }) as Row[], [all, filter]);
  const open = all.find((r) => r.id === openId);
  const districts = [...new Set(all.map((r) => r.district))].sort();
  const placed = all.filter((r) => (!filter.state || r.state === filter.state)
    && (!filter.district || r.district === filter.district));
  const scope = placed.filter((r) => !filter.category || r.category === filter.category);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const today = screen === "today";
  const data = screen === "data";
  const title = data ? "Data" : today ? "Today" : filter.starred ? "Starred" : filter.due ? "Follow-ups due" : filter.status ? STATUS_LABELS[filter.status] : "All leads";

  const pageRows = rows.slice(current * PAGE, (current + 1) * PAGE);
  const toggle = (id: string) => setSelected((s) => {
    const next = new Set(s);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const changeSelected = (change: Crm, what: string) => {
    const ids = [...selected];
    if (ids.length > CONFIRM_ABOVE && !window.confirm(`${what} for ${ids.length} leads?`)) return;
    setStore((s) => ({ ...s, crm: bulkChange(s.crm, ids, change) }));
    setNotice({ text: `${what} for ${ids.length} leads.`, bad: false });
    setSelected(new Set());
  };
  const showView = (next: Filter, nextSort: string) => {
    setScreen("leads");
    setFilter(next);
    setSort(nextSort);
    setPage(0);
    clearSelection();
  };
  function startCalling() {
    // Without a status filter, only leads still to call: new ones, retries and follow-ups that are due.
    const open = !filter.status && !filter.due;
    const queue = rows
      .filter((r) => r.phone && !UNREACHABLE.includes(r.status) && (!open || ["new", "no answer", "call later"].includes(r.status) || isDue(r)))
      .slice(0, CALL_QUEUE);
    if (!queue.length) {
      setNotice({ text: "No leads with a phone number to call in this view.", bad: false });
      return;
    }
    setCallIds(queue.map((r) => r.id));
  }

  /** Downloads the leads that match the filters, or every lead, as CSV or Excel. */
  async function exportLeads(kind: "csv" | "xlsx" | "pdf" | "json", scope: "filtered" | "all") {
    drawer.current?.close();
    const list = scope === "all" ? all : rows;
    if (!list.length) {
      setNotice({ text: "No leads to export.", bad: true });
      return;
    }
    const name = `leads-${scope === "all" ? "all" : exportName(filter)}-${today_()}`;
    if (kind === "pdf") {
      // A long list makes a long PDF, and the print window slows down with it.
      if (list.length > 1000 && !window.confirm(`A PDF of ${list.length.toLocaleString("en-IN")} leads is very long. Filter first, or continue?`)) return;
      const { printLeads } = await import("./pdf.js");
      printLeads(list, scope === "all" ? "All leads" : `Leads: ${[filter.district, filter.category && (CATEGORY_LABELS[filter.category] ?? filter.category)].filter(Boolean).join(", ") || "filtered"}`);
      setNotice({ text: `Print window opened for ${list.length.toLocaleString("en-IN")} leads. Choose Save as PDF as the printer.`, bad: false });
      return;
    }
    if (kind === "json") {
      download(`${name}.json`, toJson(list, BRAND), "application/json");
    } else if (kind === "csv") {
      download(`${name}.csv`, "\uFEFF" + toCsv(list, BRAND), "text/csv");
    } else {
      const { toXlsx } = await import("./xlsx.js"); // loaded only when needed
      download(`${name}.xlsx`, toXlsx(list, BRAND, await logoPng()), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    }
    setNotice({ text: `Exported ${list.length.toLocaleString("en-IN")} leads to ${name}.${kind}.`, bad: false });
  }

  const sidebar = (
    <Sidebar all={all} scope={scope} placed={placed} filter={filter} apply={apply} filteredCount={rows.length}
      screen={screen} onScreen={(next) => { setScreen(next); drawer.current?.close(); }}
      onImport={importFromInput}
      onExport={(kind, scope) => void exportLeads(kind, scope)}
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
              {data ? "One file per district. Add a file to update the website" : today ? "Follow-ups and the next leads to call" : `${filter.category ? CATEGORY_LABELS[filter.category] ?? filter.category : "All categories"}, ${filter.district || districts.join(" and ") || "Bokaro"}`}
            </p>
          </div>
          <label className="control order-last flex w-full items-center gap-2 focus-within:border-accent sm:order-none sm:w-80">
            <Search size={16} className="text-muted" aria-hidden />
            <input className="w-full bg-transparent outline-none" type="search" aria-label="Search"
              placeholder="Search name, phone, notes" value={filter.search}
              onChange={(e) => { setScreen("leads"); apply({ search: e.target.value }); }} />
          </label>
          <label className="btn-primary cursor-pointer focus-within:outline-2" title="Load a newer leads.json or a backup">
            <Upload size={16} aria-hidden /><span className="max-sm:sr-only">Update data</span>
            <input type="file" accept=".json" multiple className="sr-only" onChange={importFromInput} />
          </label>
          {!today && !data && all.length > 0 && (
            <button className="btn" onClick={startCalling} title="Go through leads one at a time">
              <PhoneCall size={16} aria-hidden /><span className="max-sm:sr-only">Call mode</span>
            </button>
          )}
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
              <input type="file" accept=".json" multiple className="sr-only" onChange={importFromInput} />
            </label>
          </section>
        ) : data ? (
          <DataView rows={all} report={report} onFiles={(files) => void importFiles(files)}
            onDownload={(d) => download(`${d.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`, JSON.stringify(districtFile(store, d)), "application/json")} />
        ) : today ? (
          <TodayView all={all} message={message} onOpen={setOpenId} onChange={change} />
        ) : (
          <>
            <button className="btn justify-between lg:hidden" aria-expanded={summary} onClick={() => setSummary(!summary)}>
              <span>{rows.filter((r) => r.websiteStatus !== "website").length} of {rows.length} have no website</span>
              <span className="text-accent">{summary ? "Hide summary" : "Summary"}</span>
            </button>
            <div className={summary ? "" : "hidden lg:block"}>
              <Overview view={rows} forWebsite={forWebsite} forArea={forArea} forCategory={forCategory} filter={filter} apply={apply} />
            </div>

            <Presets filter={filter} sort={sort} onApply={showView} />
            <FilterBar all={all} filter={filter} apply={apply} sort={sort} total={rows.length}
              onExport={(kind) => void exportLeads(kind, "filtered")}
              onSort={(next) => { setSort(next); setPage(0); }} />

            {rows.length === 0 ? (
              <p className="panel p-6 text-sm">No leads match these filters.</p>
            ) : (
              <>
                <LeadTable rows={pageRows} message={message}
                  onOpen={setOpenId} onChange={change} selected={selected} onSelect={toggle} />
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
                {selected.size > 0 && (
                  <BulkBar count={selected.size} total={rows.length}
                    onPage={() => setSelected((s) => new Set([...s, ...pageRows.map((r) => r.id)]))}
                    onAll={() => setSelected(new Set(rows.map((r) => r.id)))}
                    onClear={() => setSelected(new Set())}
                    onStatus={(status) => changeSelected({ status }, `Status set to ${STATUS_LABELS[status]}`)}
                    onStar={() => changeSelected({ starred: true }, "Starred")}
                    onFollowUp={(followUp) => changeSelected({ followUp }, `Follow-up set to ${followUp}`)} />
                )}
              </>
            )}
          </>
        )}
      </main>

      {callIds && (
        <CallMode all={all} ids={callIds} message={message} onChange={change} onClose={() => setCallIds(null)} />
      )}

      {open && (
        <LeadPanel key={open.id} row={open} message={message} onMessage={setMessage}
          onChange={(next) => change(open.id, next)}
          onRemove={() => { setStore((s) => removeLead(s, open.id) as Store); setOpenId(""); }}
          onClose={() => setOpenId("")} />
      )}
    </div>
  );
}
