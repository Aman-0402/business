import type { ChangeEvent } from "react";
import {
  Ban, BellRing, CircleCheck, CircleDashed, CircleX, Download, HardDriveDownload, LayoutGrid,
  PhoneOutgoing, RefreshCw, Star, Upload, type LucideIcon,
} from "lucide-react";
import { STATUSES, isDue } from "./data.js";
import type { Row } from "./types";
import { CATEGORY_LABELS, STATUS_LABELS, type Filter } from "./ui";

const ICONS: Record<string, LucideIcon> = {
  new: CircleDashed, contacted: PhoneOutgoing, interested: Star,
  "not interested": CircleX, won: CircleCheck, "do not contact": Ban,
};

type Props = {
  all: Row[];
  filter: Filter;
  apply: (next: Partial<Filter>) => void;
  onImport: (e: ChangeEvent<HTMLInputElement>) => void;
  onExport: () => void;
  onBackup: () => void;
  onReload?: () => void;
  canExport: boolean;
};

export default function Sidebar({ all, filter, apply, onImport, onExport, onBackup, onReload, canExport }: Props) {
  const scope = filter.category ? all.filter((r) => r.category === filter.category) : all;
  const categories = [...new Set(all.map((r) => r.category))].sort();

  const item = (label: string, count: number, active: boolean, onClick: () => void, Icon?: LucideIcon) => (
    <button key={label} className="side-item" aria-pressed={active} onClick={onClick}>
      {Icon && <Icon size={16} aria-hidden />}
      <span className="truncate">{label}</span>
      <span className="ml-auto tabular-nums text-side-muted">{count}</span>
    </button>
  );

  return (
    <div className="flex min-h-full flex-col gap-6 p-4">
      <div className="px-2">
        <p className="text-lg font-semibold">Business Leads</p>
        <p className="text-sm text-side-muted">Website sales tracker</p>
      </div>

      <nav aria-label="Pipeline" className="grid gap-1">
        <h2 className="side-heading">Pipeline</h2>
        {item("All leads", scope.length, !filter.status && !filter.due,
          () => apply({ status: "", due: false }), LayoutGrid)}
        {STATUSES.map((s: string) => item(STATUS_LABELS[s], scope.filter((r) => r.status === s).length,
          filter.status === s, () => apply({ status: s, due: false }), ICONS[s]))}
        {item("Follow-ups due", scope.filter((r) => isDue(r)).length, filter.due,
          () => apply({ status: "", due: true }), BellRing)}
      </nav>

      {categories.length > 0 && (
        <nav aria-label="Category" className="grid gap-1">
          <h2 className="side-heading">Category</h2>
          {item("All categories", all.length, !filter.category, () => apply({ category: "", area: "" }))}
          {categories.map((c) => item(CATEGORY_LABELS[c] ?? c, all.filter((r) => r.category === c).length,
            filter.category === c, () => apply({ category: c, area: "" })))}
        </nav>
      )}

      <div className="mt-auto grid gap-1 border-t border-side-line pt-4">
        <h2 className="side-heading">Data</h2>
        <label className="side-item focus-within:outline-2 focus-within:outline-side-ink">
          <Upload size={16} aria-hidden />Import
          <input type="file" accept=".json" className="sr-only" onChange={onImport} />
        </label>
        <button className="side-item" disabled={!canExport} onClick={onExport}>
          <Download size={16} aria-hidden />Export CSV
        </button>
        <button className="side-item" disabled={!all.length} onClick={onBackup}>
          <HardDriveDownload size={16} aria-hidden />Back up
        </button>
        {onReload && (
          <button className="side-item" onClick={onReload}>
            <RefreshCw size={16} aria-hidden />Reload scraped data
          </button>
        )}
      </div>
    </div>
  );
}
