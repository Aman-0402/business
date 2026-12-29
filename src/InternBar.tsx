import type { ChangeEvent } from "react";
import { Plus, Send, Upload } from "lucide-react";
import type { Intern } from "./types";

type Props = {
  meta: Intern; total: number; updated: number; unsent: number;
  onSend: () => void; onAdd: () => void; onLoad: (e: ChangeEvent<HTMLInputElement>) => void;
};

/** Intern: whose list this is, how far they are, and the two things they do: add a lead, send the report. */
export default function InternBar({ meta, total, updated, unsent, onSend, onAdd, onLoad }: Props) {
  const share = total ? Math.round((updated / total) * 100) : 0;
  return (
    <section className="panel grid gap-3 p-4" aria-label="Your list">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted">List for {meta.intern}</p>
          <p className="font-semibold text-balance">{meta.title || "Assigned leads"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={onAdd}><Plus size={16} aria-hidden />Add business</button>
          <button className="btn-primary" onClick={onSend}>
            <Send size={16} aria-hidden />Send to admin{unsent > 0 && <span className="tabular-nums">({unsent})</span>}
          </button>
        </div>
      </div>
      <div>
        <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Leads updated" aria-valuemin={0} aria-valuemax={total} aria-valuenow={updated}>
          <div className="h-full bg-accent" style={{ width: `${share}%` }} />
        </div>
        <p className="mt-1 flex flex-wrap justify-between gap-2 text-sm text-muted">
          <span>{updated} of {total} leads updated</span>
          <label className="link cursor-pointer focus-within:outline-2">
            <Upload size={14} className="mr-1 inline" aria-hidden />Load a new list
            <input type="file" accept=".json" className="sr-only" onChange={onLoad} />
          </label>
        </p>
      </div>
    </section>
  );
}
