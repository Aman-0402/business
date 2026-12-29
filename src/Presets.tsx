import { useState, type FormEvent } from "react";
import { Bookmark, Save, X } from "lucide-react";
import { NO_FILTER, type Filter } from "./ui";

type Preset = { name: string; filter: Partial<Filter>; sort: string; builtin?: boolean };

const KEY = "bokaro-leads-views";
/** Built-in views keep the place you chose and replace the rest. */
const BUILT_IN: Preset[] = [
  { name: "Best to call", builtin: true, sort: "reviews",
    filter: { website: "gap", phone: "mobile", rating: "4", status: "new" } },
  { name: "No site, any phone", builtin: true, sort: "best", filter: { website: "gap", phone: "phone", status: "new" } },
  { name: "Top rated, no site", builtin: true, sort: "best", filter: { website: "none", rating: "4.5" } },
  { name: "Restaurants, no site", builtin: true, sort: "best", filter: { type: "~food", website: "gap" } },
  { name: "Follow-ups due", builtin: true, sort: "followUp", filter: { due: true } },
];
const PLACE = ["state", "district", "area", "category"] as const;

function load(): Preset[] {
  try {
    const found = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(found)
      ? found.filter((p) => p && typeof p.name === "string" && p.filter && typeof p.filter === "object" && typeof p.sort === "string")
      : [];
  } catch {
    return [];
  }
}

type Props = { filter: Filter; sort: string; onApply: (filter: Filter, sort: string) => void };

/** One-click filter sets, plus views you save yourself in this browser. */
export default function Presets({ filter, sort, onApply }: Props) {
  const [saved, setSaved] = useState(load);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");

  const store = (next: Preset[]) => {
    setSaved(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage full: the view only lasts until the page closes.
    }
  };
  const full = (p: Preset): Filter => ({ ...NO_FILTER, ...p.filter });
  const active = (p: Preset) => sort === p.sort && (p.builtin
    ? (Object.keys(p.filter) as (keyof Filter)[]).every((k) => filter[k] === p.filter[k])
    : (Object.keys(NO_FILTER) as (keyof Filter)[]).every((k) => filter[k] === full(p)[k]));
  const choose = (p: Preset) => {
    const place = Object.fromEntries(PLACE.map((k) => [k, filter[k]]));
    onApply(p.builtin ? { ...NO_FILTER, ...place, ...p.filter } : full(p), p.sort);
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    const label = name.trim();
    if (!label) return;
    store([...saved.filter((p) => p.name !== label), { name: label, filter, sort }]);
    setName("");
    setNaming(false);
  };

  return (
    <section aria-label="Saved views" className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1 text-sm text-muted"><Bookmark size={14} aria-hidden />Views</span>
      {[...BUILT_IN, ...saved].map((p) => (
        <span key={p.name} className="inline-flex gap-1">
          <button className="btn chip" aria-pressed={active(p)} onClick={() => choose(p)}>{p.name}</button>
          {!p.builtin && (
            <button className="btn px-2" aria-label={`Delete view ${p.name}`}
              onClick={() => store(saved.filter((s) => s.name !== p.name))}><X size={14} aria-hidden /></button>
          )}
        </span>
      ))}
      {naming ? (
        <form className="flex gap-2" onSubmit={save}>
          <input className="control w-44" aria-label="Name for this view" placeholder="Name this view" value={name}
            maxLength={40} autoFocus onChange={(e) => setName(e.target.value)} />
          <button className="btn-primary" type="submit">Save</button>
          <button className="btn" type="button" onClick={() => setNaming(false)}>Cancel</button>
        </form>
      ) : (
        <button className="btn text-accent" onClick={() => setNaming(true)}><Save size={14} aria-hidden />Save current</button>
      )}
    </section>
  );
}
