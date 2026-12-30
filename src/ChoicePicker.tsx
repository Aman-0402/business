import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export type Opt = [value: string, label: string];

type Props = {
  label: string;
  options: Opt[];
  /** Chosen value. With multiple, the chosen values joined by "|". */
  value: string;
  onChange: (value: string) => void;
  multiple?: boolean;
  /** Text for the empty choice ("All"). Pass null for a list that always has one choice. */
  allLabel?: string | null;
  /** Greyed out, with this text, until something else is chosen first. */
  locked?: string;
  /** Text on the button when nothing is chosen, if not the all-label. */
  empty?: string;
  /** With a value of "", picking still calls onChange and the button stays on `empty` (used by the business-kind finder). */
  className?: string;
};

const SHOW = 200;
const SEP = "|";

/** The pop-up: a search box and one big tap target per choice. Built only while open. */
function Popup({ label, options, value, multiple, allLabel, onChange, onClose }: Omit<Props, "locked" | "empty" | "className"> & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const chosen = multiple ? (value ? value.split(SEP) : []) : [value];
  useEffect(() => { dialog.current?.showModal(); }, []);
  const q = text.trim().toLowerCase();
  const found = options.filter(([, t]) => !q || t.toLowerCase().includes(q));
  const shown = found.slice(0, SHOW);
  const close = () => dialog.current?.close();
  const toggle = (v: string) => onChange((chosen.includes(v) ? chosen.filter((a) => a !== v) : [...chosen, v]).join(SEP));
  return (
    <dialog ref={dialog} className="modal" aria-label={`Choose ${label.toLowerCase()}`}
      onClose={(e) => { e.stopPropagation(); onClose(); }}
      onClick={(e) => e.target === dialog.current && close()}>
      <div className="grid gap-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{label}</h2>
          <button className="btn size-11 px-0" aria-label="Close" onClick={close}><X size={18} aria-hidden /></button>
        </div>
        {options.length > 8 && (
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input className="control w-full pl-9" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={`Search ${label.toLowerCase()}`}
              aria-label={`Search ${label.toLowerCase()}`} autoComplete="off" />
          </label>
        )}
        {multiple && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">{chosen.length} chosen</span>
            <span className="flex gap-4">
              <button type="button" className="link cursor-pointer" onClick={() => onChange([...new Set([...chosen, ...found.map(([v]) => v)])].join(SEP))}>Select all{q ? " shown" : ""}</button>
              <button type="button" className="link cursor-pointer" onClick={() => onChange("")}>Clear</button>
            </span>
          </div>
        )}
        <div className="grid max-h-[55dvh] gap-1.5 overflow-auto sm:grid-cols-2" role={multiple ? "group" : "listbox"} aria-label={label}>
          {!multiple && allLabel !== null && !q && (
            <button type="button" className="btn chip justify-start text-left" aria-pressed={value === ""} onClick={() => { onChange(""); close(); }}>
              <span className="flex-1">{allLabel ?? "All"}</span>{value === "" && <Check size={16} aria-hidden />}
            </button>
          )}
          {shown.map(([v, t]) => {
            const on = multiple ? chosen.includes(v) : v === value;
            return (
              <button key={v} type="button" className="btn chip justify-start text-left" aria-pressed={on}
                onClick={() => { if (multiple) toggle(v); else { onChange(v); close(); } }}>
                <span className="flex-1">{t}</span>{on && <Check size={16} aria-hidden />}
              </button>
            );
          })}
          {found.length === 0 && <p className="col-span-full py-4 text-center text-sm text-muted">Nothing matches "{text}".</p>}
          {found.length > SHOW && <p className="col-span-full py-2 text-center text-sm text-muted">Showing {SHOW} of {found.length.toLocaleString("en-IN")}. Type to narrow the list.</p>}
        </div>
        {multiple && <button className="btn-primary" onClick={close}>Done</button>}
      </div>
    </dialog>
  );
}

/** A filter field as a button that opens a pop-up, in place of a long drop-down. */
export default function ChoicePicker({ label, options, value, onChange, multiple, allLabel, locked, empty, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const count = multiple && value ? value.split(SEP).length : 0;
  const current = multiple
    ? count === 0 ? "" : count === 1 ? options.find(([v]) => v === value)?.[1].replace(/ \(\d+\)$/, "") ?? value : `${count} chosen`
    : options.find(([v]) => v === value)?.[1] ?? "";
  const text = locked ?? (current || empty || allLabel || "All");
  return (
    <div className={`grid min-w-0 gap-1 text-sm text-muted ${className}`}>
      <span>{label}</span>
      <button type="button" className="control flex w-full min-w-0 cursor-pointer items-center gap-2 text-left text-ink hover:border-accent disabled:cursor-not-allowed disabled:opacity-60"
        aria-haspopup="dialog" aria-label={`${label}: ${text}`} disabled={!!locked} onClick={() => setOpen(true)}>
        <span className={`min-w-0 flex-1 truncate ${current ? "font-medium" : ""}`}>{text}</span>
        <ChevronDown size={16} className="shrink-0 text-muted" aria-hidden />
      </button>
      {open && <Popup label={label} options={options} value={value} onChange={onChange} multiple={multiple} allLabel={allLabel} onClose={() => setOpen(false)} />}
    </div>
  );
}
