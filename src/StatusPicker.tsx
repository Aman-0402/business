import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { STATUS_GROUPS, STATUS_LABELS } from "./ui";
import { STATUS_ICONS } from "./Sidebar";

type Props = {
  /** Current status. Leave out for a button that only sets one (the bulk bar). */
  value?: string;
  onPick: (status: string) => void;
  /** field: labelled form field. cell: compact, for a table row. action: a plain button. */
  variant?: "field" | "cell" | "action";
  /** Screen reader name for cell and action. */
  label?: string;
  /** Text of the action button. */
  text?: string;
  className?: string;
};

/** The pop-up: every status in groups, one tap to choose. Built only while open. */
function Popup({ value, onPick, onClose }: { value?: string; onPick: (s: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} className="modal" aria-label="Choose a status"
      onClose={(e) => { e.stopPropagation(); onClose(); }}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className="grid gap-4 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Choose a status</h2>
          <button className="btn size-11 px-0" aria-label="Close" onClick={() => dialog.current?.close()}><X size={18} aria-hidden /></button>
        </div>
        {STATUS_GROUPS.map(([title, keys]) => (
          <section key={title} className="grid gap-2">
            <h3 className="text-sm font-medium text-muted">{title}</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {keys.map((key) => {
                const Icon = STATUS_ICONS[key];
                const on = key === value;
                return (
                  <button key={key} type="button" className="btn chip justify-start text-left" aria-pressed={on}
                    onClick={() => { onPick(key); dialog.current?.close(); }}>
                    {Icon && <Icon size={16} className="shrink-0 text-accent" aria-hidden />}
                    <span className="flex-1">{STATUS_LABELS[key]}</span>
                    {on && <Check size={16} aria-hidden />}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </dialog>
  );
}

/** Status as a button that opens the pop-up, in place of a drop-down. */
export default function StatusPicker({ value, onPick, variant = "field", label, text = "Set status", className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const Current = value ? STATUS_ICONS[value] : undefined;
  const popup = open && <Popup value={value} onPick={onPick} onClose={() => setOpen(false)} />;

  if (variant === "action") {
    return (
      <>
        <button type="button" className={`btn ${className}`} aria-haspopup="dialog" aria-label={label} onClick={() => setOpen(true)}>{text}</button>
        {popup}
      </>
    );
  }
  const button = (
    <button type="button" className={`control flex w-full cursor-pointer items-center gap-2 text-left font-medium hover:border-accent ${variant === "cell" ? className : ""}`}
      aria-haspopup="dialog" aria-label={variant === "cell" ? label : undefined} aria-labelledby={variant === "field" ? "status-label status-value" : undefined}
      onClick={() => setOpen(true)}>
      {Current && <Current size={16} className="shrink-0 text-accent" aria-hidden />}
      <span id={variant === "field" ? "status-value" : undefined} className="min-w-0 flex-1 truncate">{value ? STATUS_LABELS[value] ?? value : ""}</span>
      <ChevronDown size={16} className="shrink-0 text-muted" aria-hidden />
    </button>
  );
  if (variant === "cell") return <>{button}{popup}</>;
  return (
    <div className="grid gap-1 text-sm font-medium">
      <span id="status-label">Status</span>
      {button}
      {popup}
    </div>
  );
}
