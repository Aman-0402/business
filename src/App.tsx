import { useDeferredValue, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { ChevronLeft, ChevronRight, Menu, Moon, PanelLeftOpen, PhoneCall, RefreshCw, Send, Share2, Sun, Upload } from "lucide-react";
import {
  DEFAULT_MESSAGE, EMPTY, WEBSITE, UNREACHABLE, bulkChange, countByDistrict, districtFile, importInto, inCategories, isDue, mergeLeads, removeLead, selectRows, toCsv, toJson, toRows, today as today_,
} from "./data.js";
import AssignDialog from "./AssignDialog";
import BulkBar from "./BulkBar";
import { BRAND, logoPng } from "./brand.js";
import CallMode from "./CallMode";
import DataView, { type Report } from "./DataView";
import FilterBar from "./FilterBar";
import { isOldDefault, setSender } from "./messages.js";
import InternBar from "./InternBar";
import { UpGuideView, UpNotice, noticeSeen, useGuidePage } from "./UpGuide";
import LeadPanel from "./LeadPanel";
import LeadTable from "./LeadTable";
import NewLeadDialog from "./NewLeadDialog";
import Presets from "./Presets";
import ReportsView from "./ReportsView";
import SearchBox from "./SearchBox";
import SendDialog from "./SendDialog";
import Skeleton from "./Skeleton";
import Sidebar from "./Sidebar";
import TodayView from "./TodayView";
import { isAssignment, isReport, mergeAssignment, sentSnapshot, startAssignment, taskStats, tasksOf, unsentCount, updatedCount } from "./intern.js";
import { canShareFiles, shareFile } from "./share.js";
import { readIntern, readStore, writeIntern, writeStore } from "./storage.js";
import type { Crm, Intern, Lead, Row, Store } from "./types";
import { categoryText, exportName, filterTitle, NO_FILTER, STATUS_LABELS, type Filter, type Screen } from "./ui";
import BackupReminder, { markBackedUp } from "./BackupReminder";
import DuplicatesView from "./DuplicatesView";
import InternsView from "./InternsView";
import DashboardView from "./DashboardView";

const CALL_QUEUE = 200;
const CONFIRM_ABOVE = 10;

const KEY = "bokaro-leads";
const SENDER_KEY = "business-leads-sender";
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
  const [message, setMessage] = useState(() => {
    const saved = localStorage.getItem(MESSAGE_KEY);
    return saved && !isOldDefault(saved) ? saved : DEFAULT_MESSAGE;
  });
  const [filter, setFilter] = useState(NO_FILTER);
  const [sort, setSort] = useState("best");
  const [screen, setScreen] = useState<Screen>("leads");
  // Set when this browser was opened with an intern's assignment file: then it is a locked list.
  const [intern, setIntern] = useState<Intern | null>(null);
  const [dialog, setDialog] = useState<"" | "assign" | "send" | "add">("");
  const locked = intern !== null;
  // An intern can sign their messages with a name of their own. Empty means Aman Raj.
  const [senderName, setSenderName] = useState(() => localStorage.getItem(SENDER_KEY) ?? "");
  setSender(locked ? senderName : "");
  const [guide, setGuide] = useGuidePage();
  const [upNotice, setUpNotice] = useState(false);
  // What the app is working on right now, so a long import or export never looks frozen.
  const [busy, setBusy] = useState("");
  const [updateReady, setUpdateReady] = useState(false);
  useEffect(() => {
    const on = () => setUpdateReady(true);
    window.addEventListener("app-updated", on);
    return () => window.removeEventListener("app-updated", on);
  }, []);
  /** Shows the busy bar, lets it paint, then runs the slow work. */
  async function working<T>(label: string, run: () => Promise<T>): Promise<T> {
    setBusy(label);
    await new Promise((r) => setTimeout(r, 40));
    try { return await run(); } finally { setBusy(""); }
  }
  const [report, setReport] = useState<Report[]>([]);
  const [page, setPage] = useState(0);
  const drawer = useRef<HTMLDialogElement>(null);
  // Wide screens: the menu can be hidden to give the list the whole width. Remembered in this browser.
  const [menuHidden, setMenuHidden] = useState(() => localStorage.getItem("business-leads-menu-hidden") === "1");
  const hideMenu = (hide: boolean) => {
    setMenuHidden(hide);
    try { localStorage.setItem("business-leads-menu-hidden", hide ? "1" : "0"); } catch { /* it just resets next visit */ }
  };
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
  // file: the last export, so it can be shared from the phone's share sheet.
  const [notice, setNotice] = useState<{ text: string; bad: boolean; file?: { name: string; data: string | Uint8Array; type: string } }>({ text: "", bad: false });

  useEffect(() => {
    Promise.all([readStore(), readIntern()])
      .then(([found, meta]) => {
        if (found) saved.current = found as Store;
        setStore((found as Store | undefined) ?? loadOld());
        setIntern((meta as Intern | undefined) ?? null);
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
      // Only a text the owner typed is kept. The built-in texts are not saved, so a later change to them reaches every browser.
      if (message === DEFAULT_MESSAGE) localStorage.removeItem(MESSAGE_KEY);
      else localStorage.setItem(MESSAGE_KEY, message);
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
    if (!import.meta.env.DEV || !ready || locked) return;
    void sync();
    const timer = setInterval(() => void sync(), 30_000);
    return () => clearInterval(timer);
  }, [ready, locked]);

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
  /** Opens an intern's assignment: this browser then shows only that list. */
  function openAssignment(file: any) {
    if (!intern && Object.keys(store.leads).length > 0) {
      setNotice({ text: "This is an intern assignment, but this browser already holds lead data. Open it on the intern's phone, or in a private window.", bad: true });
      return;
    }
    // A second file for the same intern adds to the list they already have, and their work stays.
    if (intern && String(file.intern ?? "").trim().toLowerCase() === intern.intern.trim().toLowerCase()) {
      const merged = mergeAssignment(store, intern, file);
      setStore(merged.store as Store);
      setIntern(merged.meta as Intern);
      void writeIntern(merged.meta);
      setScreen("leads");
      setPage(0);
      setNotice({ text: merged.added > 0
        ? `${merged.added} new leads added to your list (${Object.keys(merged.store.leads).length} in all). Your earlier work is kept.`
        : "That file has no new leads: you already have all of them.", bad: merged.added === 0 });
      return;
    }
    if (intern && unsentCount(store, intern) > 0
      && !window.confirm(`You have ${unsentCount(store, intern)} updates not sent to the admin yet. Load the new list anyway?`)) return;
    const { store: fresh, meta } = startAssignment(file);
    setStore(fresh as Store);
    setIntern(meta as Intern);
    void writeIntern(meta);
    setFilter(NO_FILTER);
    setScreen("leads");
    setPage(0);
    setNotice({ text: `List loaded for ${meta.intern || "you"}: ${Object.keys(fresh.leads).length} leads. Call them, then press Send to admin.`, bad: false });
  }

  const importFiles = (files: File[]) =>
    working(`Reading ${files.length === 1 ? "1 file" : `${files.length} files`}`, () => importFilesNow(files));

  async function importFilesNow(files: File[]) {
    drawer.current?.close(); // so the result message is visible
    const read = await Promise.all(files.map(async (file) => {
      try { return { file, data: JSON.parse(await file.text()) as unknown }; } catch { return { file, data: undefined }; }
    }));
    const assignment = read.find((r) => isAssignment(r.data));
    if (assignment) return openAssignment(assignment.data);
    if (locked) {
      setNotice({ text: "This browser holds an intern list. Only a new assignment file from the admin can be loaded.", bad: true });
      return;
    }
    let next = store;
    const parsed: unknown[] = [];
    const lines: Report[] = [];
    let sawReport = false;
    for (const { file, data } of read) {
      try {
        if (isReport(data)) { sawReport = true; throw new Error("report"); }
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
        : sawReport ? `${text} That is an intern report. Open Intern reports in the menu to review it.`
        : `${text} Choose leads.json, a district file or a backup from this dashboard.`,
      bad: parsed.length === 0,
    });
  }
  function importFromInput(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length) void importFiles(files);
  }

  const backupNow = () => { download("leads-backup.json", JSON.stringify(store), "application/json"); markBackedUp(); };
  const stamp = (next: Crm): Crm => ({ ...next, at: new Date().toISOString() });
  const change = (id: string, next: Crm) =>
    setStore((s) => ({ ...s, crm: bulkChange(s.crm, [id], stamp(next)) }));
  const clearSelection = () => setSelected((s) => (s.size ? new Set() : s));
  const apply = (next: Partial<Filter>) => {
    setFilter((f) => ({ ...f, ...next }));
    setPage(0);
    clearSelection();
    drawer.current?.close();
  };

  // An intern with several tasks can look at one task, or all of them.
  const [taskSel, setTaskSel] = useState("all");
  const allRows = useMemo(() => toRows(store) as Row[], [store]);
  const all = useMemo(() => {
    if (!intern || taskSel === "all") return allRows;
    const ids = new Set(tasksOf(intern, store).find((t: { id: string }) => t.id === taskSel)?.ids ?? []);
    return ids.size ? allRows.filter((r) => ids.has(r.id)) : allRows;
  }, [allRows, intern, store, taskSel]);
  // Typing in the search box stays smooth with 30,000 leads: the list catches up a moment later.
  const lazyFilter = useDeferredValue(filter);
  const lazySort = useDeferredValue(sort);
  const stale = lazyFilter !== filter || lazySort !== sort;
  const rows = useMemo(() => selectRows(all, lazyFilter, lazySort) as Row[], [all, lazyFilter, lazySort]);
  // The same filters minus one, so the summary can still show that one's other choices.
  const forWebsite = useMemo(() => selectRows(all, { ...lazyFilter, website: "" }) as Row[], [all, lazyFilter]);
  const forCategory = useMemo(() => selectRows(all, { ...lazyFilter, category: "", website: "" }) as Row[], [all, lazyFilter]);
  const forArea = useMemo(() => selectRows(all, { ...lazyFilter, area: "" }) as Row[], [all, lazyFilter]);
  const open = all.find((r) => r.id === openId);
  const districts = [...new Set(all.map((r) => r.district))].sort();
  const placed = all.filter((r) => (!filter.state || r.state === filter.state)
    && (!filter.district || r.district === filter.district));
  const scope = placed.filter((r) => inCategories(filter.category, r.category));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const today = screen === "today";
  const data = screen === "data";
  const reports = screen === "reports";
  const dups = screen === "duplicates";
  const interns = screen === "interns";
  const dash = screen === "dashboard";
  const title = dash ? "Dashboard" : interns ? "Interns and tasks" : dups ? "Duplicates" : reports ? "Intern reports" : data ? "Data" : today ? "Today" : filter.starred ? "Starred" : filter.due ? "Follow-ups due" : filter.status ? STATUS_LABELS[filter.status] : "All leads";

  const pageRows = rows.slice(current * PAGE, (current + 1) * PAGE);
  const toggle = (id: string) => setSelected((s) => {
    const next = new Set(s);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const changeSelected = (change: Crm, what: string) => {
    const ids = [...selected];
    if (ids.length > CONFIRM_ABOVE && !window.confirm(`${what} for ${ids.length} leads?`)) return;
    setStore((s) => ({ ...s, crm: bulkChange(s.crm, ids, stamp(change)) }));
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
  const exportLeads = (kind: "csv" | "xlsx" | "pdf" | "json", scope: "filtered" | "all") =>
    working(`Preparing ${kind === "xlsx" ? "Excel" : kind.toUpperCase()}`, () => exportNow(kind, scope));

  async function exportNow(kind: "csv" | "xlsx" | "pdf" | "json", scope: "filtered" | "all") {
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
      printLeads(list, scope === "all" ? "All leads" : `Leads: ${[filter.district, filter.category && categoryText(filter.category)].filter(Boolean).join(", ") || "filtered"}`);
      setNotice({ text: `Print window opened for ${list.length.toLocaleString("en-IN")} leads. Choose Save as PDF as the printer.`, bad: false });
      return;
    }
    let file: { name: string; data: string | Uint8Array; type: string };
    if (kind === "json") {
      file = { name: `${name}.json`, data: toJson(list, BRAND), type: "application/json" };
    } else if (kind === "csv") {
      file = { name: `${name}.csv`, data: "\uFEFF" + toCsv(list, BRAND), type: "text/csv" };
    } else {
      const { toXlsx } = await import("./xlsx.js"); // loaded only when needed
      file = { name: `${name}.xlsx`, data: toXlsx(list, BRAND, await logoPng()), type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
    }
    download(file.name, file.data, file.type);
    setNotice({ text: `Exported ${list.length.toLocaleString("en-IN")} leads to ${file.name}.`, bad: false, file });
  }

  /** Sends the file just exported through the phone's share sheet (WhatsApp, email, Drive). */
  async function shareExport() {
    const file = notice.file;
    if (!file) return;
    const result = await shareFile(file.name, file.data, file.type, "Leads from ARX Infotech");
    if (result === "unsupported") setNotice({ ...notice, text: "This browser cannot share files. The file was saved to your downloads.", bad: true });
  }

  const meta = intern;
  // Intern with Uttar Pradesh clinic or chemist leads: a notice once per visit, and a guide page.
  const upIntern = locked && all.some((r) => r.state === "Uttar Pradesh" && (r.category === "medical" || r.category === "optical"));
  useEffect(() => { if (upIntern && !guide && !noticeSeen()) setUpNotice(true); }, [upIntern]);
  const taskList = meta ? (taskStats(store, meta) as { id: string; no: number; name: string; total: number; updated: number }[]) : [];
  const shownTask = taskList.find((t) => t.id === taskSel);
  const updated = shownTask ? shownTask.updated : meta ? updatedCount(store, meta) : 0;
  const unsent = meta ? unsentCount(store, meta) : 0;
  const sentNow = () => {
    if (!meta) return;
    const next = { ...meta, sent: sentSnapshot(store, meta), reportedAt: new Date().toISOString() } as Intern;
    setIntern(next);
    void writeIntern(next);
  };
  const addBusiness = (lead: Lead) => {
    // A business the intern adds joins the task they are looking at (the newest one when they look at all).
    if (meta) {
      const tasks = tasksOf(meta, store).map((t: { id: string; ids: string[] }) => ({ ...t }));
      const into = tasks.find((t: { id: string }) => t.id === taskSel) ?? tasks.at(-1);
      if (into) {
        into.ids = [...into.ids, lead.id];
        const next = { ...meta, tasks } as Intern;
        setIntern(next);
        void writeIntern(next);
      }
    }
    setStore((s) => ({ ...s, leads: { ...s.leads, [lead.id]: lead }, crm: { ...s.crm, [lead.id]: stamp({ notes: `Added by ${meta?.intern ?? "intern"}` }) } }));
    setNotice({ text: `${lead.name} added to your list.`, bad: false });
  };

  const sidebar = (collapsible: boolean) => (
    <Sidebar onCollapse={collapsible ? () => hideMenu(true) : undefined} all={all} scope={scope} placed={placed} filter={filter} apply={apply} filteredCount={rows.length}
      locked={locked} screen={screen} onScreen={(next) => { setScreen(next); drawer.current?.close(); }}
      onImport={importFromInput}
      onExport={(kind, scope) => void exportLeads(kind, scope)}
      onBackup={() => { backupNow(); drawer.current?.close(); }}
      onReload={import.meta.env.DEV ? () => void sync(true) : undefined} />
  );

  if (!ready) return <Skeleton error={notice.bad ? notice.text : undefined} onReload={() => location.reload()} />;

  return (
    <div className={`mx-auto max-w-[1760px] lg:grid ${menuHidden ? "lg:grid-cols-[minmax(0,1fr)]" : "lg:grid-cols-[clamp(18rem,22vw,22rem)_minmax(0,1fr)]"}`}>
      {busy && (
        <div role="status" className="fixed inset-x-0 top-0 z-50">
          <div className="busy-bar" />
          <p className="mx-auto mt-2 w-fit rounded-full border border-line bg-surface px-4 py-1.5 text-sm shadow-sm">{busy}...</p>
        </div>
      )}
      {updateReady && (
        <div role="status" className="panel fixed inset-x-3 bottom-3 z-50 flex flex-wrap items-center gap-3 p-4 shadow-lg sm:inset-x-auto sm:right-4 sm:w-96">
          <p className="min-w-0 flex-1 text-sm">A new version of Business Leads is ready.</p>
          <button className="btn-primary" onClick={() => location.reload()}><RefreshCw size={16} aria-hidden />Refresh</button>
          <button className="btn" onClick={() => setUpdateReady(false)}>Later</button>
        </div>
      )}
      {!menuHidden && <aside className="sticky top-3 my-3 ml-3 hidden h-[calc(100dvh-1.5rem)] overflow-x-hidden overflow-y-auto rounded-2xl bg-side text-side-ink lg:block">{sidebar(true)}</aside>}
      <dialog ref={drawer} className="drawer lg:hidden" aria-label="Menu"
        onClick={(e) => e.target === drawer.current && drawer.current.close()}>
        {sidebar(false)}
      </dialog>

      <main className="grid min-w-0 content-start gap-4 px-4 pb-8 lg:px-6">
        <header className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-b border-line bg-bg px-4 py-3 lg:-mx-6 lg:px-6">
          <button className="btn size-11 px-0 lg:hidden" aria-label="Open menu"
            onClick={() => drawer.current?.showModal()}><Menu size={18} aria-hidden /></button>
          {menuHidden && (
            <button className="btn hidden size-11 px-0 lg:inline-flex" aria-label="Show the menu" title="Show the menu"
              onClick={() => hideMenu(false)}><PanelLeftOpen size={18} aria-hidden /></button>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold leading-tight">{title}</h1>
            <p className="hidden text-sm text-muted sm:block">
              {dash ? "Where the website gaps are. Tap a bar or a card to open those leads" : interns ? "Which leads and areas each intern has, and how far they got" : dups ? "The same business listed more than once" : reports ? "What your interns did. Review it, then add it to your data" : data ? "One file per district. Add a file to update the website" : today ? "Follow-ups and the next leads to call" : `${filter.category ? categoryText(filter.category) : "All categories"}, ${filter.district || districts.join(" and ") || "Bokaro"}`}
            </p>
          </div>
          <SearchBox value={filter.search} onSearch={(text) => { setScreen("leads"); apply({ search: text }); }} />
          {locked ? (
            <button className="btn-primary" onClick={() => setDialog("send")}>
              <Send size={16} aria-hidden /><span className="max-sm:sr-only">Send to admin</span>
            </button>
          ) : (
            <label className="btn-primary cursor-pointer focus-within:outline-2" title="Load a newer leads.json or a backup">
              <Upload size={16} aria-hidden /><span className="max-sm:sr-only">Update data</span>
              <input type="file" accept=".json" multiple className="sr-only" onChange={importFromInput} />
            </label>
          )}
          {!today && !data && !reports && !dups && !interns && !dash && all.length > 0 && (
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

        <div className="flex flex-wrap items-center gap-3 empty:hidden">
          <p role="status" className={`text-sm empty:hidden ${notice.bad ? "text-warn" : "text-muted"}`}>{notice.text}</p>
          {notice.file && canShareFiles() && (
            <button className="btn" onClick={() => void shareExport()}><Share2 size={16} aria-hidden />Share this file</button>
          )}
        </div>

        {!locked && ready && <BackupReminder crm={store.crm} onBackup={backupNow} />}

        {locked && meta && all.length > 0 && !reports && !(guide && upIntern) && (
          <InternBar meta={meta} total={all.length} updated={updated} tasks={taskList} taskSel={taskSel} onTask={(id) => { setTaskSel(id); setPage(0); }} unsent={unsent} onGuide={upIntern ? () => setGuide(true) : undefined}
            senderName={senderName} onSender={(v) => { setSenderName(v); try { localStorage.setItem(SENDER_KEY, v); } catch { /* the name just resets next visit */ } }}
            onSend={() => setDialog("send")} onAdd={() => setDialog("add")} onLoad={importFromInput} />
        )}

        {guide && upIntern ? (
          <UpGuideView onBack={() => setGuide(false)} />
        ) : all.length === 0 ? (
          <section className="panel p-8">
            <h2 className="text-lg font-semibold">No leads in this browser yet</h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Run <code>npm run scrape -- coaching</code> on your computer, then import
              the <code>data/leads.json</code> file it writes. The file stays in this browser and is not uploaded.
            </p>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Interns: choose the assignment file your admin sent. This page then shows only your list.
            </p>
            <label className="btn-primary mt-4 focus-within:outline-2">
              <Upload size={16} aria-hidden />Import leads
              <input type="file" accept=".json" multiple className="sr-only" onChange={importFromInput} />
            </label>
          </section>
        ) : dash ? (
          <div className={`transition-opacity ${stale ? "opacity-60" : ""}`} aria-busy={stale}>
            <DashboardView all={all} rows={rows} forWebsite={forWebsite} forArea={forArea} forCategory={forCategory} filter={filter} apply={apply}
              show={(next) => { apply(next); setScreen("leads"); }} />
          </div>
        ) : interns ? (
          <InternsView rows={all} onAssign={() => { setScreen("leads"); setNotice({ text: "Filter the leads you want to give, then press Assign to intern under the filters. Pick the intern name from the list.", bad: false }); }} />
        ) : dups ? (
          <DuplicatesView rows={all} onOpen={setOpenId}
            onRemove={(ids) => { setStore((s) => ids.reduce((acc, id) => removeLead(acc, id) as Store, s)); setNotice({ text: `Deleted ${ids.length} ${ids.length === 1 ? "lead" : "leads"}.`, bad: false }); }} />
        ) : reports ? (
          <ReportsView store={store} onApply={(next, text) => { setStore(next); setNotice({ text, bad: false }); }} />
        ) : data ? (
          <DataView rows={all} report={report} onFiles={(files) => void importFiles(files)}
            onDownload={(d) => download(`${d.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`, JSON.stringify(districtFile(store, d)), "application/json")} />
        ) : today ? (
          <TodayView all={all} message={message} onOpen={setOpenId} onChange={change} />
        ) : (
          <div className={`grid gap-4 transition-opacity ${stale ? "opacity-60" : ""}`} aria-busy={stale}>
            <Presets filter={filter} sort={sort} onApply={showView} />
            <FilterBar all={all} filter={filter} apply={apply} sort={sort} total={rows.length}
              onExport={locked ? undefined : (kind) => void exportLeads(kind, "filtered")}
              onAssign={locked ? undefined : () => setDialog("assign")}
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
          </div>
        )}
      </main>

      {callIds && (
        <CallMode all={all} ids={callIds} message={message} onChange={change} onClose={() => setCallIds(null)} />
      )}

      {open && (
        <LeadPanel key={open.id} row={open} locked={locked} message={message} onMessage={setMessage}
          onChange={(next) => change(open.id, next)}
          onRemove={() => { setStore((s) => removeLead(s, open.id) as Store); setOpenId(""); }}
          onClose={() => setOpenId("")} />
      )}

      {upNotice && upIntern && <UpNotice onOk={() => setUpNotice(false)} onMore={() => { setUpNotice(false); setGuide(true); }} />}
      {dialog === "assign" && (
        <AssignDialog rows={rows} store={store} title={filterTitle(filter)} onDownload={download}
          onDone={(text) => setNotice({ text, bad: false })} onClose={() => setDialog("")} />
      )}
      {dialog === "send" && meta && (
        <SendDialog store={store} meta={meta} onDownload={download}
          onSent={(text) => { sentNow(); setNotice({ text, bad: false }); }} onClose={() => setDialog("")} />
      )}
      {dialog === "add" && meta && (
        <NewLeadDialog intern={meta.intern} defaults={{ state: all[0]?.state ?? "", district: all[0]?.district ?? "", category: all[0]?.category ?? "", area: "" }}
          onAdd={addBusiness} onClose={() => setDialog("")} />
      )}
    </div>
  );
}
