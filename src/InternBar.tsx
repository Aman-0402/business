import type { ChangeEvent } from "react";
import { BookOpen, FilePlus2, PartyPopper, Plus, Send } from "lucide-react";
import type { Intern } from "./types";

type TaskTab = { id: string; no: number; name: string; total: number; updated: number };
type Props = {
  meta: Intern; total: number; updated: number; unsent: number;
  tasks: TaskTab[]; taskSel: string; onTask: (id: string) => void;
  onSend: () => void; onAdd: () => void; onGuide?: () => void; senderName: string; onSender: (name: string) => void; onLoad: (e: ChangeEvent<HTMLInputElement>) => void;
};

/** Intern: whose list this is, how far they are, and the two things they do: add a lead, send the report. */
export default function InternBar({ meta, total, updated, unsent, tasks, taskSel, onTask, onSend, onAdd, onGuide, senderName, onSender, onLoad }: Props) {
  const share = total ? Math.round((updated / total) * 100) : 0;
  const finished = total > 0 && updated >= total;
  return (
    <div className="grid gap-3">
    <section className="panel grid gap-3 p-4" aria-label="Your list">
      <label className="grid gap-1 text-sm font-medium sm:max-w-sm">Your name in WhatsApp messages
        <input className="control" value={senderName} placeholder="Aman Raj" maxLength={40} autoComplete="name"
          onChange={(e) => onSender(e.target.value.replace(/[*_~\n]/g, ""))} />
        <span className="text-sm font-normal text-muted">Messages are signed with this name. Leave it empty to use Aman Raj.</span>
      </label>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted">List for {meta.intern}</p>
          <p className="font-semibold text-balance">{meta.title || "Assigned leads"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onGuide && <button className="btn" onClick={onGuide}><BookOpen size={16} aria-hidden />UP guide</button>}
          <button className="btn" onClick={onAdd}><Plus size={16} aria-hidden />Add business</button>
          <button className="btn-primary" onClick={onSend}>
            <Send size={16} aria-hidden />Send to admin{unsent > 0 && <span className="tabular-nums">({unsent})</span>}
          </button>
        </div>
      </div>
      {tasks.length > 1 && (
        <div role="tablist" aria-label="Your tasks" className="flex gap-1 overflow-x-auto rounded-lg bg-bg p-1 text-sm font-medium">
          {[{ id: "all", label: "All tasks", total: tasks.reduce((n, t) => n + t.total, 0), updated: tasks.reduce((n, t) => n + t.updated, 0) },
            ...tasks.map((t) => ({ id: t.id, label: `Task ${t.no}${t.name ? `: ${t.name}` : ""}`, total: t.total, updated: t.updated }))].map((t) => (
            <button key={t.id} role="tab" type="button" aria-selected={taskSel === t.id} onClick={() => onTask(t.id)}
              className={`min-h-11 flex-none rounded-md px-3 text-left ${taskSel === t.id ? "bg-surface text-ink shadow-sm" : "text-muted"}`}>
              <span className="block max-w-48 truncate">{t.label}</span>
              <span className="block text-xs font-normal tabular-nums">{t.updated} of {t.total} done</span>
            </button>
          ))}
        </div>
      )}
      <div>
        <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Leads updated" aria-valuemin={0} aria-valuemax={total} aria-valuenow={updated}>
          <div className="h-full bg-accent" style={{ width: `${share}%` }} />
        </div>
        <p className="mt-1 flex flex-wrap justify-between gap-2 text-sm text-muted">
          <span>{updated} of {total} leads updated</span>
        </p>
      </div>
    </section>

    <section aria-label="Get a new list"
      className={`grid gap-3 rounded-xl border-2 p-4 sm:grid-cols-[1fr_auto] sm:items-center ${finished ? "border-accent bg-accent/10" : "border-line bg-surface"}`}>
      <div className="flex items-start gap-3">
        <span className={`grid size-11 flex-none place-items-center rounded-full ${finished ? "bg-accent text-white" : "bg-bg text-accent"}`} aria-hidden>
          {finished ? <PartyPopper size={22} /> : <FilePlus2 size={22} />}
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{finished ? "You finished your list. Get more leads" : "Need more leads?"}</h2>
          <ol className="mt-1 grid gap-0.5 text-sm text-muted">
            <li><b className="text-ink">1.</b> Press Send to admin, so your work is reported{unsent > 0 ? ` (${unsent} not sent yet)` : ""}.</li>
            <li><b className="text-ink">2.</b> Ask your admin for a new assignment file.</li>
            <li><b className="text-ink">3.</b> Tap the button and pick that file. The new leads are added and your work stays.</li>
          </ol>
        </div>
      </div>
      <label className={`${finished ? "btn-primary" : "btn"} min-h-12 cursor-pointer justify-center text-base focus-within:outline-2`}>
        <FilePlus2 size={18} aria-hidden />Click here to get a new assignment
        <input type="file" accept=".json" className="sr-only" onChange={onLoad} />
      </label>
    </section>
    </div>
  );
}
