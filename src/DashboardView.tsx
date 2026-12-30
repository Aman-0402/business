import ChoicePicker, { type Opt } from "./ChoicePicker";
import Overview from "./Overview";
import type { Row } from "./types";
import { CATEGORY_LABELS, filterTitle, NO_FILTER, type Filter } from "./ui";

type Props = {
  all: Row[];
  rows: Row[];
  forWebsite: Row[];
  forArea: Row[];
  forCategory: Row[];
  filter: Filter;
  /** Sets filters. */
  apply: (next: Partial<Filter>) => void;
  /** Sets filters and opens the leads, for a tap on a bar or a card. */
  show: (next: Partial<Filter>) => void;
};

const counted = (rows: Row[], key: "state" | "district" | "category", label = (v: string) => v): Opt[] => {
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r[key], (counts.get(r[key]) ?? 0) + 1);
  return [...counts].sort(([a], [b]) => label(a).localeCompare(label(b), "en")).map(([v, n]) => [v, `${label(v)} (${n.toLocaleString("en-IN")})`]);
};

/** The summary on a page of its own: pick a place and category, see the gaps, tap anything to open those leads. */
export default function DashboardView({ all, rows, forWebsite, forArea, forCategory, filter, apply, show }: Props) {
  const inState = all.filter((r) => !filter.state || r.state === filter.state);
  const inDistrict = inState.filter((r) => !filter.district || r.district === filter.district);
  return (
    <div className="grid gap-4">
      <section className="panel grid gap-3 p-3" aria-label="What the dashboard covers">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ChoicePicker label="State" options={counted(all, "state")} value={filter.state} onChange={(v) => apply({ state: v, district: "", area: "", type: "" })} />
          <ChoicePicker label="District" options={counted(inState, "district")} value={filter.district} locked={filter.state ? undefined : "Pick a state first"}
            onChange={(v) => apply({ district: v, area: "", type: "" })} />
          <ChoicePicker label="Category" options={counted(inDistrict, "category", (c) => CATEGORY_LABELS[c] ?? c)} value={filter.category}
            onChange={(v) => apply({ category: v, type: "" })} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-muted">Showing: <b className="text-ink">{filterTitle(filter)}</b> ({rows.length.toLocaleString("en-IN")} leads)</p>
          <span className="flex gap-2">
            <button className="btn" onClick={() => apply(NO_FILTER)}>Clear all</button>
            <button className="btn-primary" onClick={() => show({})}>Open these leads</button>
          </span>
        </div>
      </section>
      <Overview view={rows} forWebsite={forWebsite} forArea={forArea} forCategory={forCategory} filter={filter} apply={show} />
    </div>
  );
}
