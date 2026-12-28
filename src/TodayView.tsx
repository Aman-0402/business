import { useState } from "react";
import { selectRows } from "./data.js";
import LeadTable from "./LeadTable";
import type { Crm, Row } from "./types";
import { CATEGORY_LABELS } from "./ui";

type Props = {
  all: Row[];
  message: string;
  onOpen: (id: string) => void;
  onChange: (id: string, change: Crm) => void;
};

const NEXT = 20;

const distinct = (rows: Row[], key: "district" | "area" | "category") =>
  [...new Set(rows.map((r) => r[key]))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

/** The day's work: follow-ups that are due, then the best leads nobody has called yet. */
export default function TodayView({ all, message, onOpen, onChange }: Props) {
  const [pick, setPick] = useState({ district: "", area: "", category: "" });
  const due = selectRows(all, { due: true }, "followUp") as Row[];
  // New, no own website, has a mobile number: the ones worth a call. Marking one contacted moves the list on.
  const waiting = selectRows(all, { ...pick, status: "new", website: "gap", phone: "mobile" }, "reviews") as Row[];
  // Starred leads still being worked, so a bookmark never hides behind the main list.
  const starred = (selectRows(all, { starred: true }, "best") as Row[])
    .filter((r) => ["new", "no answer", "call later", "contacted", "interested", "meeting set", "demo sent", "proposal sent"].includes(r.status));
  const inDistrict = all.filter((r) => !pick.district || r.district === pick.district);

  const select = (key: keyof typeof pick, label: string, values: string[], text = (v: string) => v) => (
    <label className="grid min-w-0 gap-1 text-sm text-muted">{label}
      <select className="control w-full min-w-0 text-ink" aria-label={label} value={pick[key]}
        onChange={(e) => setPick({ ...pick, [key]: e.target.value, ...(key === "district" ? { area: "" } : {}) })}>
        <option value="">All</option>
        {values.map((v) => <option key={v} value={v}>{text(v)}</option>)}
      </select>
    </label>
  );

  return (
    <div className="grid gap-6">
      <section aria-labelledby="due-heading" className="grid gap-3">
        <h2 id="due-heading" className="text-lg font-semibold">Follow-ups due ({due.length})</h2>
        {due.length ? (
          <LeadTable rows={due} message={message} onOpen={onOpen} onChange={onChange} />
        ) : (
          <p className="panel p-5 text-sm text-muted">Nothing due. Set a follow-up date on a lead to see it here.</p>
        )}
      </section>

      {starred.length > 0 && (
        <section aria-labelledby="star-heading" className="grid gap-3">
          <h2 id="star-heading" className="text-lg font-semibold">Starred ({starred.length})</h2>
          <LeadTable rows={starred.slice(0, NEXT)} message={message} onOpen={onOpen} onChange={onChange} />
        </section>
      )}

      <section aria-labelledby="next-heading" className="grid gap-3">
        <div>
          <h2 id="next-heading" className="text-lg font-semibold">Next to call</h2>
          <p className="text-sm text-muted">
            New leads with no own website and a mobile number, most reviewed first. {waiting.length} waiting.
          </p>
        </div>
        <div className="panel grid grid-cols-2 gap-3 p-3 sm:grid-cols-3">
          {select("district", "District", distinct(all, "district"))}
          {select("area", "Area", distinct(inDistrict, "area"))}
          {select("category", "Category", distinct(inDistrict, "category"), (c) => CATEGORY_LABELS[c] ?? c)}
        </div>
        {waiting.length ? (
          <LeadTable rows={waiting.slice(0, NEXT)} message={message} onOpen={onOpen} onChange={onChange} />
        ) : (
          <p className="panel p-5 text-sm text-muted">No new leads match. Pick another area or category.</p>
        )}
      </section>
    </div>
  );
}
