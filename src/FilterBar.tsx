import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { STATUSES, WEBSITE } from "./data.js";
import type { Row } from "./types";
import { CATEGORY_LABELS, NO_FILTER, PHONE_LABELS, RATING_LABELS, STATUS_LABELS, type Filter } from "./ui";

type Props = {
  all: Row[]; filter: Filter; apply: (next: Partial<Filter>) => void;
  sort: string; onSort: (sort: string) => void;
};
type Option = [value: string, label: string];

/** Places the scraper covers, so they show in the lists before any lead is saved. */
const PLANNED: { state: string; districts: string[] }[] = [
  { state: "Jharkhand", districts: ["Bokaro", "Dhanbad"] },
  { state: "Rajasthan", districts: ["Bhiwadi", "Alwar"] },
  { state: "Uttar Pradesh", districts: ["Kanpur", "Lucknow"] },
];

const SORT_LABELS: Record<string, string> = {
  best: "Best leads", reviews: "Most reviews", area: "Area", name: "Name", followUp: "Follow-up date",
};

/** Distinct values of one field with how many leads each has. */
function counted(rows: Row[], key: "state" | "district" | "area" | "category", label = (v: string) => v, extra: string[] = []): Option[] {
  const counts = new Map<string, number>();
  for (const v of extra) counts.set(v, 0);
  for (const row of rows) counts.set(row[key], (counts.get(row[key]) ?? 0) + 1);
  return [...counts]
    .sort(([a], [b]) => label(a).localeCompare(label(b), "en", { numeric: true }))
    .map(([v, n]) => [v, n ? `${label(v)} (${n})` : `${label(v)} (no leads yet)`]);
}

export default function FilterBar({ all, filter, apply, sort, onSort }: Props) {
  const [open, setOpen] = useState(false);
  const inState = all.filter((r) => !filter.state || r.state === filter.state);
  const inDistrict = inState.filter((r) => !filter.district || r.district === filter.district);
  const categoryLabel = (c: string) => CATEGORY_LABELS[c] ?? c;

  // Choosing a wider place clears the narrower ones, which may not exist inside it.
  const plannedDistricts = PLANNED.filter((p) => !filter.state || p.state === filter.state).flatMap((p) => p.districts);
  // District unlocks once a state is chosen, Area once a district is chosen.
  const fields: { key: keyof Filter; label: string; options: Option[]; reset?: Partial<Filter>; locked?: string }[] = [
    { key: "state", label: "State", options: counted(all, "state", (v) => v, PLANNED.map((p) => p.state)), reset: { district: "", area: "" } },
    { key: "district", label: "District", options: counted(inState, "district", (v) => v, plannedDistricts), reset: { area: "" },
      locked: filter.state ? undefined : "Pick a state first" },
    { key: "area", label: "Area", options: counted(inDistrict, "area"),
      locked: filter.district ? undefined : "Pick a district first" },
    { key: "category", label: "Category", options: counted(inDistrict, "category", categoryLabel) },
    { key: "website", label: "Website", options: [["gap", "No own website"], ...Object.entries(WEBSITE as Record<string, string>)] },
    { key: "phone", label: "Phone", options: Object.entries(PHONE_LABELS) },
    { key: "rating", label: "Rating", options: Object.entries(RATING_LABELS) },
    { key: "status", label: "Status", options: (STATUSES as string[]).map((s) => [s, STATUS_LABELS[s]]) },
  ];

  const chips = fields.filter((f) => filter[f.key]).map((f) => ({
    key: f.key,
    text: `${f.label}: ${f.options.find(([v]) => v === filter[f.key])?.[1].replace(/ \(\d+\)$/, "") ?? filter[f.key]}`,
    clear: { [f.key]: "", ...f.reset } as Partial<Filter>,
  }));
  if (filter.due) chips.push({ key: "due", text: "Follow-ups due", clear: { due: false } });

  return (
    <section aria-label="Filters" className="grid gap-3">
      <button className="btn justify-between lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="flex items-center gap-2"><SlidersHorizontal size={16} aria-hidden />Filters and sort</span>
        {chips.length > 0 && <span className="text-accent">{chips.length} on</span>}
      </button>
      <div className={`panel grid-cols-2 gap-3 p-3 sm:grid-cols-3 lg:grid lg:grid-cols-5 ${open ? "grid" : "hidden"}`}>
        {fields.map((f) => (
          <label key={f.key} className="grid min-w-0 gap-1 text-sm text-muted">{f.label}
            <select className="control w-full min-w-0 text-ink disabled:cursor-not-allowed disabled:opacity-60" aria-label={f.label} value={String(filter[f.key])} disabled={!!f.locked}
              onChange={(e) => apply({ [f.key]: e.target.value, ...f.reset })}>
              <option value="">{f.locked ?? "All"}</option>
              {f.options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
        ))}
        <label className="grid min-w-0 gap-1 text-sm text-muted">Sort by
          <select className="control w-full min-w-0 text-ink" aria-label="Sort by" value={sort} onChange={(e) => onSort(e.target.value)}>
            {Object.entries(SORT_LABELS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
      </div>
      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c.key}>
              <button className="btn" aria-label={`Remove filter ${c.text}`} onClick={() => apply(c.clear)}>
                {c.text}<X size={14} aria-hidden />
              </button>
            </li>
          ))}
          <li><button className="btn text-accent" onClick={() => apply(NO_FILTER)}>Clear all</button></li>
        </ul>
      )}
    </section>
  );
}
