import { useRef } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { STATUS_GROUPS, STATUS_LABELS } from "./ui";
import { STATUS_ICONS } from "./Sidebar";

type Props = { value: string; onPick: (status: string) => void };

/** Status as one button. It opens a pop-up with every status in groups, one tap to choose. */
export default function StatusPicker({ value, onPick }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const Current = STATUS_ICONS[value];
  return (
    <div className="grid gap-1 text-sm font-medium">
      <span id="status-label">Status</span>
      <button type="button" className="control flex w-full cursor-pointer items-center gap-2 text-left hover:border-accent"
        aria-haspopup="dialog" aria-labelledby="status-label status-value" onClick={() => dialog.current?.showModal()}>
        {Current && <Current size={16} className="text-accent" aria-hidden />}
        <span id="status-value" className="flex-1">{STATUS_LABELS[value] ?? value}</span>
        <ChevronDown size={16} className="text-muted" aria-hidden />
      </button>
      <dialog ref={dialog} className="modal" aria-label="Choose a status" onClose={(e) => e.stopPropagation()}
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
    </div>
  );
}
