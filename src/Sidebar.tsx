import UpdateControls from "./UpdateControls";
import { PanelLeftClose } from "lucide-react";
import { Fragment, type ChangeEvent } from "react";
import {
  BarChart3, Ban, Braces, ClipboardCheck, BellRing, CalendarCheck, ChevronDown, CircleCheck, CircleDashed, CircleX, CircleSlash, Download, HardDriveDownload,
  Clock, Copy, Database, DoorClosed, FileSpreadsheet, FileText, Hammer, Handshake, IndianRupee, LayoutGrid, PackageCheck, PhoneMissed, PhoneOff, PhoneOutgoing, Send, RefreshCw, Star, Unplug, Upload, Users, type LucideIcon,
} from "lucide-react";
import { isDue } from "./data.js";
import type { Row } from "./types";
import { CATEGORY_GROUPS, CATEGORY_LABELS, STATUS_GROUPS, STATUS_LABELS, type Filter, type Screen } from "./ui";

export const STATUS_ICONS: Record<string, LucideIcon> = {
  new: CircleDashed, "no answer": PhoneMissed, "call later": Clock, contacted: PhoneOutgoing, interested: Star,
  "meeting set": Handshake, "demo sent": Send, "proposal sent": FileText,
  won: CircleCheck, building: Hammer, delivered: PackageCheck, paid: IndianRupee,
  "not interested": CircleX, "no need": CircleSlash, "no number": Unplug, "wrong number": PhoneOff, closed: DoorClosed, "do not contact": Ban,
};

type Props = {
  /** Desktop only: hides the sidebar. The phone menu has no such button. */
  onCollapse?: () => void;
  all: Row[];
  /** Leads in the chosen state, district and category: what the pipeline counts. */
  scope: Row[];
  /** Leads in the chosen state and district: what the category counts. */
  placed: Row[];
  filter: Filter;
  apply: (next: Partial<Filter>) => void;
  screen: Screen;
  onScreen: (screen: Screen) => void;
  /** An intern's browser: only their list, no data tools. */
  locked?: boolean;
  onImport: (e: ChangeEvent<HTMLInputElement>) => void;
  onExport: (kind: "csv" | "xlsx" | "pdf" | "json", scope: "filtered" | "all") => void;
  /** Leads matching the filters, and all leads. */
  filteredCount: number;
  onBackup: () => void;
  onReload?: () => void;
};

export default function Sidebar({ all, scope, placed, filter, apply, screen, onScreen, onImport, onExport, onBackup, onReload, filteredCount, locked, onCollapse }: Props) {
  const leads = screen === "leads";
  const go = (next: Partial<Filter>) => { onScreen("leads"); apply(next); };
  const counts = new Map<string, number>();
  for (const r of placed) counts.set(r.category, (counts.get(r.category) ?? 0) + 1);

  const known = new Set(CATEGORY_GROUPS.flatMap(([, keys]) => keys));
  const other = [...counts.keys()].filter((c) => !known.has(c));
  const groups = [...CATEGORY_GROUPS, ...(other.length ? [["Other", other] as [string, string[]]] : [])]
    .map(([title, keys]) => ({ title, keys: keys.filter((k) => counts.has(k)).sort((a, b) => (CATEGORY_LABELS[a] ?? a).localeCompare(CATEGORY_LABELS[b] ?? b)) }))
    .filter((g) => g.keys.length > 0);

  const item = (label: string, count: number, active: boolean, onClick: () => void, Icon?: LucideIcon) => (
    <button key={label} className="side-item" aria-pressed={active} onClick={onClick}>
      {Icon && <Icon size={16} aria-hidden />}
      <span className="min-w-0 break-words">{label}</span>
      {count >= 0 && <span className="ml-auto tabular-nums text-side-muted">{count}</span>}
    </button>
  );

  return (
    <div className="flex min-h-full flex-col gap-6 p-4">
      <div className="flex items-center gap-3 px-2">
        <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width={40} height={40} className="size-10 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold leading-tight">Business Leads</p>
          <p className="text-sm text-side-muted">Website sales tracker</p>
        </div>
        {onCollapse && (
          <button type="button" className="grid size-9 flex-none place-items-center rounded-lg hover:bg-side-line/60" aria-label="Hide the menu" title="Hide the menu" onClick={onCollapse}>
            <PanelLeftClose size={18} aria-hidden />
          </button>
        )}
      </div>

      <div className="grid gap-1">
        {!locked && item("Dashboard", -1, screen === "dashboard", () => onScreen("dashboard"), BarChart3)}
        {item("Today", all.filter((r) => isDue(r)).length, screen === "today", () => onScreen("today"), CalendarCheck)}
      </div>

      <nav aria-label="Pipeline" className="grid gap-1">
        <h2 className="side-heading">Pipeline</h2>
        {item("All leads", scope.length, leads && !filter.status && !filter.due && !filter.starred,
          () => go({ status: "", due: false, starred: false }), LayoutGrid)}
        {item("Starred", scope.filter((r) => r.starred).length, leads && filter.starred,
          () => go({ status: "", due: false, starred: true }), Star)}
        {item("Follow-ups due", scope.filter((r) => isDue(r)).length, leads && filter.due,
          () => go({ status: "", due: true, starred: false }), BellRing)}
        {STATUS_GROUPS.map(([title, keys, collapsed]) => {
          const rows = keys.map((s) => item(STATUS_LABELS[s], scope.filter((r) => r.status === s).length,
            leads && filter.status === s, () => go({ status: s, due: false, starred: false }), STATUS_ICONS[s]));
          return collapsed ? (
            // Closed unless the chosen status is inside.
            <details key={title + filter.status} open={keys.includes(filter.status)} className="group">
              <summary className="side-item list-none [&::-webkit-details-marker]:hidden">
                <ChevronDown size={16} aria-hidden className="-rotate-90 transition-transform group-open:rotate-0" />
                <span className="min-w-0 break-words">{title}</span>
                <span className="ml-auto tabular-nums text-side-muted">{scope.filter((r) => keys.includes(r.status)).length}</span>
              </summary>
              <div className="grid gap-1 pl-4">{rows}</div>
            </details>
          ) : <Fragment key={title}>{rows}</Fragment>;
        })}
      </nav>

      {groups.length > 0 && (
        <nav aria-label="Category" className="grid gap-1">
          <h2 className="side-heading">Category</h2>
          {item("All categories", placed.length, leads && !filter.category, () => go({ category: "", area: "" }))}
          {groups.map((g) => (
            // Open by default only for the group holding the chosen category.
            <details key={g.title + filter.category} open={g.keys.includes(filter.category)} className="group">
              <summary className="side-item list-none [&::-webkit-details-marker]:hidden">
                <ChevronDown size={16} aria-hidden className="-rotate-90 transition-transform group-open:rotate-0" />
                <span className="min-w-0 break-words">{g.title}</span>
                <span className="ml-auto tabular-nums text-side-muted">{g.keys.reduce((n, k) => n + (counts.get(k) ?? 0), 0)}</span>
              </summary>
              <div className="grid gap-1 pl-4">
                {g.keys.map((c) => item(CATEGORY_LABELS[c] ?? c, counts.get(c) ?? 0,
                  leads && filter.category === c, () => go({ category: c, area: "" })))}
              </div>
            </details>
          ))}
        </nav>
      )}

      {locked ? (
        <div className="mt-auto grid gap-1 border-t border-side-line pt-4">
          <h2 className="side-heading">More leads</h2>
          <label className="side-item focus-within:outline-2 focus-within:outline-side-ink">
            <Upload size={16} aria-hidden />Get a new assignment
            <input type="file" accept=".json" className="sr-only" onChange={onImport} />
          </label>
        </div>
      ) : (
      <div className="mt-auto grid gap-1 border-t border-side-line pt-4">
        <h2 className="side-heading">Data</h2>
        {item("Intern reports", -1, screen === "reports", () => onScreen("reports"), ClipboardCheck)}
        {item("Interns and tasks", -1, screen === "interns", () => onScreen("interns"), Users)}
        {item("Duplicates", -1, screen === "duplicates", () => onScreen("duplicates"), Copy)}
        {item("Districts and files", new Set(all.map((r) => r.district)).size, screen === "data", () => onScreen("data"), Database)}
        <label className="side-item focus-within:outline-2 focus-within:outline-side-ink">
          <Upload size={16} aria-hidden />Update data
          <input type="file" accept=".json" multiple className="sr-only" onChange={onImport} />
        </label>
        <h2 className="side-heading mt-2">Export</h2>
        {filteredCount !== all.length && (<>
          {item(`CSV, filtered`, filteredCount, false, () => onExport("csv", "filtered"), Download)}
          {item(`Excel, filtered`, filteredCount, false, () => onExport("xlsx", "filtered"), FileSpreadsheet)}
          {item(`PDF, filtered`, filteredCount, false, () => onExport("pdf", "filtered"), FileText)}
          {item(`JSON, filtered`, filteredCount, false, () => onExport("json", "filtered"), Braces)}
        </>)}
        {item(filteredCount !== all.length ? "CSV, all leads" : "CSV", all.length, false, () => onExport("csv", "all"), Download)}
        {item(filteredCount !== all.length ? "Excel, all leads" : "Excel", all.length, false, () => onExport("xlsx", "all"), FileSpreadsheet)}
        {item(filteredCount !== all.length ? "PDF, all leads" : "PDF", all.length, false, () => onExport("pdf", "all"), FileText)}
        {item(filteredCount !== all.length ? "JSON, all leads" : "JSON", all.length, false, () => onExport("json", "all"), Braces)}
        <button className="side-item" disabled={!all.length} onClick={onBackup}>
          <HardDriveDownload size={16} aria-hidden />Back up
        </button>
        {onReload && (
          <button className="side-item" onClick={onReload}>
            <RefreshCw size={16} aria-hidden />Reload scraped data
          </button>
        )}
      </div>
      )}
      <UpdateControls />
    </div>
  );
}
