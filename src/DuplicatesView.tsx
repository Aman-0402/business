import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { findDuplicates } from "./duplicates.js";
import type { Row } from "./types";
import { CATEGORY_LABELS, STATUS_LABELS } from "./ui";

type Props = {
  rows: Row[];
  onOpen: (id: string) => void;
  /** Deleted leads stay deleted on later imports. */
  onRemove: (ids: string[]) => void;
};

type Kind = "same" | "shared" | "chain";
type Group = { phone: string; kind: Kind; rows: Row[] };

const KINDS: [Kind, string, string][] = [
  ["same", "Likely duplicates", "Same name, number and area. Keep one."],
  ["shared", "Shared numbers", "Different names on one number. Check by eye."],
  ["chain", "Chains", "Same name in different areas or districts. Branches, not duplicates."],
];
const PAGE = 40;

/** Leads that look like one business listed more than once. */
export default function DuplicatesView({ rows, onOpen, onRemove }: Props) {
  const groups = useMemo(() => findDuplicates(rows) as Group[], [rows]);
  const [kind, setKind] = useState<Kind>("same");
  const [shown, setShown] = useState(PAGE);
  const counts = (k: Kind) => groups.filter((g) => g.kind === k).length;
  const list = groups.filter((g) => g.kind === kind);
  const info = KINDS.find(([k]) => k === kind)!;

  const keepFirst = (g: Group) => {
    const extra = g.rows.slice(1);
    if (confirm(`Keep "${g.rows[0].name}" and delete ${extra.length} other ${extra.length === 1 ? "listing" : "listings"}? Deleted leads stay deleted.`)) {
      onRemove(extra.map((r) => r.id));
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of match">
        {KINDS.map(([k, label]) => (
          <button key={k} className="btn chip" aria-pressed={kind === k} onClick={() => { setKind(k); setShown(PAGE); }}>
            {label} <span className="text-muted">{counts(k)}</span>
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">{info[2]} Matched by phone number, so leads without a full number are not checked.</p>

      {list.length === 0 && <p className="panel p-5 text-sm text-muted">Nothing found here.</p>}
      <ul className="grid gap-3">
        {list.slice(0, shown).map((g) => (
          <li key={g.phone} className="panel grid gap-2 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Copy size={16} className="text-accent" aria-hidden />
              <p className="mr-auto text-sm font-medium">{g.rows.length} listings, {g.phone}</p>
              {g.kind === "same" && <button className="btn" onClick={() => keepFirst(g)}>Keep first, delete the rest</button>}
            </div>
            <ul className="grid divide-y divide-line">
              {g.rows.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-2 py-2">
                  <button className="min-h-11 min-w-0 flex-1 cursor-pointer text-left" onClick={() => onOpen(r.id)}>
                    <span className="block truncate font-medium hover:text-accent">{r.name}</span>
                    <span className="block truncate text-sm text-muted">
                      {r.district}, {r.area} · {CATEGORY_LABELS[r.category] ?? r.category} · {STATUS_LABELS[r.status]}
                    </span>
                  </button>
                  <button className="btn" aria-label={`Delete ${r.name}`}
                    onClick={() => confirm(`Delete "${r.name}"? Deleted leads stay deleted.`) && onRemove([r.id])}>Delete</button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {list.length > shown && <button className="btn justify-self-center" onClick={() => setShown(shown + PAGE)}>Show more ({list.length - shown} left)</button>}
    </div>
  );
}
