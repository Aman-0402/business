import { useRef } from "react";
import { Braces, Download, Users, FileSpreadsheet, FileText, SlidersHorizontal, X } from "lucide-react";
import { AREA_SEP, FOOD_TYPE, STATUSES, WEBSITE, inCategories, isFood } from "./data.js";
import ChoicePicker from "./ChoicePicker";
import { PLANS } from "./plans.js";
import type { Row } from "./types";
import { CATEGORY_LABELS, NO_FILTER, categoryText, PHONE_LABELS, PLANNED, RATING_LABELS, STATUS_LABELS, type Filter } from "./ui";

type Props = {
  all: Row[]; filter: Filter; apply: (next: Partial<Filter>) => void;
  sort: string; onSort: (sort: string) => void;
  /** Leads matching, for the button that closes the phone sheet. */
  total: number;
  /** Downloads exactly the leads the filters show. */
  onExport?: (kind: "csv" | "xlsx" | "pdf" | "json") => void;
  /** Turns these leads into an intern's assignment file. Admin only. */
  onAssign?: () => void;
};
type Option = [value: string, label: string];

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


export default function FilterBar({ all, filter, apply, sort, onSort, total, onExport, onAssign }: Props) {
  const sheet = useRef<HTMLDialogElement>(null);
  const inState = all.filter((r) => !filter.state || r.state === filter.state);
  const inDistrict = inState.filter((r) => !filter.district || r.district === filter.district);
  const categoryLabel = (c: string) => CATEGORY_LABELS[c] ?? c;
  // Business types in the chosen place and category, most common first, with food as one choice.
  const inCategory = inDistrict.filter((r) => inCategories(filter.category, r.category));
  const typeCounts = new Map<string, number>();
  for (const r of inCategory) if (r.type) typeCounts.set(r.type, (typeCounts.get(r.type) ?? 0) + 1);
  const foodCount = inCategory.filter((r) => isFood(r.type)).length;
  const typeOptions: Option[] = [
    ...(foodCount ? [[FOOD_TYPE, `Restaurants, cafes and food (${foodCount})`] as Option] : []),
    ...[...typeCounts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 80)
      .map(([t, n]): Option => [t, `${t} (${n})`]),
  ];

  // The 28 demo sites, with how many leads each one fits in the chosen place, and the ones nothing fits yet.
  const demoCounts = new Map<string, number>();
  for (const r of inCategory) demoCounts.set(r.demo || "none", (demoCounts.get(r.demo || "none") ?? 0) + 1);
  const demoOptions: Option[] = [
    ...PLANS.filter((p) => p.key !== "general" && demoCounts.get(p.key)).map((p): Option => [p.key, `${p.label} (${demoCounts.get(p.key)})`]),
    ...(demoCounts.get("none") ? [["none", `No demo yet (${demoCounts.get("none")})`] as Option] : []),
  ];

  // Every business kind in the chosen place, whatever its category: the 28 demo groups first, then Google's own types.
  const inPlace = inDistrict;
  const placeDemo = new Map<string, number>();
  const placeType = new Map<string, number>();
  for (const r of inPlace) {
    if (r.demo) placeDemo.set(r.demo, (placeDemo.get(r.demo) ?? 0) + 1);
    if (r.type) placeType.set(r.type, (placeType.get(r.type) ?? 0) + 1);
  }
  const kindChoices = [
    ...PLANS.filter((p) => p.key !== "general" && placeDemo.get(p.key)).map((p) => ({ label: `${p.label} (group of similar businesses, ${placeDemo.get(p.key)})`, apply: { demo: p.key, type: "", category: "" } as Partial<Filter> })),
    ...[...placeType].sort((a, b) => b[1] - a[1]).map(([t, n]) => ({ label: `${t} (${n})`, apply: { type: t, demo: "", category: "" } as Partial<Filter> })),
  ];
  const categoryNote = filter.category
    ? `${categoryText(filter.category)} includes: ${[...typeCounts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t, n]) => `${t} (${n})`).join(", ")}`
    : "";

  // Choosing a wider place clears the narrower ones, which may not exist inside it.
  const plannedDistricts = PLANNED.filter((p) => !filter.state || p.state === filter.state).flatMap((p) => p.districts);
  // District unlocks once a state is chosen, Area once a district is chosen.
  const fields: { key: keyof Filter; label: string; options: Option[]; reset?: Partial<Filter>; locked?: string }[] = [
    { key: "state", label: "State", options: counted(all, "state", (v) => v, PLANNED.map((p) => p.state)), reset: { district: "", area: "", type: "" } },
    { key: "district", label: "District", options: counted(inState, "district", (v) => v, plannedDistricts), reset: { area: "", type: "" },
      locked: filter.state ? undefined : "Pick a state first" },
    { key: "area", label: "Area", options: counted(inDistrict, "area"),
      locked: filter.district ? undefined : "Pick a district first" },
    { key: "category", label: "Category", options: counted(inDistrict, "category", categoryLabel), reset: { type: "" } },
    { key: "type", label: "Type", options: typeOptions },
    { key: "demo", label: "Demo site", options: demoOptions },
    { key: "website", label: "Website", options: [["gap", "No own website"], ...Object.entries(WEBSITE as Record<string, string>)] },
    { key: "phone", label: "Phone", options: Object.entries(PHONE_LABELS) },
    { key: "rating", label: "Rating", options: Object.entries(RATING_LABELS) },
    { key: "status", label: "Status", options: (STATUSES as string[]).map((s) => [s, STATUS_LABELS[s]]) },
  ];

  const chips = fields.filter((f) => filter[f.key]).map((f) => ({
    key: f.key,
    text: `${f.label}: ${f.key === "category" ? categoryText(filter.category).split(" + ").join(", ") : f.key === "area" ? String(filter.area).split(AREA_SEP).join(", ") : f.options.find(([v]) => v === filter[f.key])?.[1].replace(/ \(\d+\)$/, "") ?? filter[f.key]}`,
    clear: { [f.key]: "", ...f.reset } as Partial<Filter>,
  }));
  if (filter.due) chips.push({ key: "due", text: "Follow-ups due", clear: { due: false } });
  if (filter.starred) chips.push({ key: "starred", text: "Starred", clear: { starred: false } });

  const controls = (
    <>
        <ChoicePicker label="Find a business kind" className="col-span-full lg:col-span-2" empty="Search jewellery, hardware, dentist..." allLabel={null}
          options={kindChoices.map((c): [string, string] => [c.label, c.label])} value=""
          onChange={(label) => { const hit = kindChoices.find((c) => c.label === label); if (hit) apply(hit.apply); }} />
        {fields.map((f) => (
          <ChoicePicker key={f.key} label={f.label} options={f.options} value={String(filter[f.key])} locked={f.locked} multiple={f.key === "area" || f.key === "category"} copyTitle={f.key === "area" ? `Areas in ${filter.district || "this district"}` : undefined}
            onChange={(v) => apply({ [f.key]: v, ...f.reset })} />
        ))}
        {categoryNote && <p className="col-span-full text-sm text-muted">{categoryNote}</p>}
        <ChoicePicker label="Sort by" options={Object.entries(SORT_LABELS)} value={sort} allLabel={null} onChange={onSort} />
    </>
  );

  return (
    <section aria-label="Filters" className="grid gap-3">
      <button className="btn justify-between lg:hidden" onClick={() => sheet.current?.showModal()}>
        <span className="flex items-center gap-2"><SlidersHorizontal size={16} aria-hidden />Filters and sort</span>
        {chips.length > 0 && <span className="text-accent">{chips.length} on</span>}
      </button>
      <div className="panel hidden grid-cols-5 gap-3 p-3 lg:grid">{controls}</div>
      <dialog ref={sheet} className="bottom lg:hidden" aria-label="Filters and sort"
        onClick={(e) => e.target === sheet.current && sheet.current.close()}>
        <div className="grid gap-4 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filters and sort</h2>
            <button className="btn" onClick={() => sheet.current?.close()}>Close</button>
          </div>
          <div className="grid grid-cols-2 gap-3">{controls}</div>
          <div className="flex gap-2">
            <button className="btn flex-1" onClick={() => apply(NO_FILTER)}>Clear all</button>
            <button className="btn-primary flex-1" onClick={() => sheet.current?.close()}>Show {total} leads</button>
          </div>
        </div>
      </dialog>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={onExport ? "Export these leads" : "Matching leads"}>
        <p className="mr-auto text-sm text-muted" role="status">{total.toLocaleString("en-IN")} leads match</p>
        {onExport && (<>
          <span className="text-sm text-muted">Export these</span>
          <button className="btn" disabled={!total} onClick={() => onExport("csv")}><Download size={16} aria-hidden />CSV</button>
          <button className="btn" disabled={!total} onClick={() => onExport("xlsx")}><FileSpreadsheet size={16} aria-hidden />Excel</button>
          <button className="btn" disabled={!total} onClick={() => onExport("pdf")}><FileText size={16} aria-hidden />PDF</button>
          <button className="btn" disabled={!total} onClick={() => onExport("json")}><Braces size={16} aria-hidden />JSON</button>
        </>)}
        {onAssign && <button className="btn-primary" disabled={!total} onClick={onAssign}><Users size={16} aria-hidden />Assign to intern</button>}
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
