import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, MapPin, MessageCircle, Navigation, Phone, Star, X } from "lucide-react";
import { UNREACHABLE, WEBSITE, addDays, directionsUrl, today, whatsappUrl } from "./data.js";
import { useLanguage } from "./language";
import LanguagePicker from "./LanguagePicker";
import { safeHref, telHref } from "./LeadPanel";
import type { Crm, Row } from "./types";
import { STATUS_LABELS } from "./ui";

type Props = {
  all: Row[];
  /** The queue, fixed when call mode opened, so a lead does not vanish after it is marked. */
  ids: string[];
  message: string;
  onChange: (id: string, change: Crm) => void;
  onClose: () => void;
};

const OUTCOMES = ["no answer", "call later", "contacted", "interested", "meeting set", "not interested", "no need", "no number", "wrong number", "do not contact"];
/** These two come back tomorrow unless a later date is already set. */
const RETRY = new Set(["no answer", "call later"]);
const BIG = "btn h-14 flex-1 flex-col gap-0.5 text-sm";

/** One lead at a time, with big buttons: for calling down a list or walking a market. */
export default function CallMode({ all, ids, message, onChange, onClose }: Props) {
  const lang = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  const byId = useMemo(() => new Map(all.map((r) => [r.id, r])), [all]);
  const queue = ids.map((id) => byId.get(id)).filter((r): r is Row => Boolean(r));
  const i = Math.min(index, queue.length - 1);
  const row = queue[i];
  const go = (to: number) => setIndex(Math.max(0, Math.min(queue.length - 1, to)));

  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).matches("textarea, input")) return;
    if (e.key === "ArrowRight") go(i + 1);
    if (e.key === "ArrowLeft") go(i - 1);
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) go(i + (dx < 0 ? 1 : -1));
  };

  const blocked = row ? UNREACHABLE.includes(row.status) : false;

  return (
    <dialog ref={ref} className="call" aria-label="Call mode" onClose={onClose} onKeyDown={onKey}>
      {row ? (
        <div className="flex min-h-full flex-col gap-4 p-4 sm:p-6"
          onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchEnd={onTouchEnd}>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted" role="status">Lead {i + 1} of {queue.length}</p>
            <progress className="h-1.5 flex-1 accent-[var(--accent)]" max={queue.length} value={i + 1} aria-hidden />
            <button className="btn size-11 px-0 pointer-fine:size-9" aria-pressed={row.starred}
              aria-label={row.starred ? "Remove star" : "Star this lead"} onClick={() => onChange(row.id, { starred: !row.starred })}>
              <Star size={18} className={row.starred ? "fill-current text-warn" : ""} aria-hidden />
            </button>
            <button className="btn size-11 px-0 pointer-fine:size-9" aria-label="Close call mode"
              onClick={() => ref.current?.close()}><X size={18} aria-hidden /></button>
          </div>

          <div>
            <h2 className="text-2xl font-semibold leading-tight text-balance">{row.name}</h2>
            <p className="mt-1 text-sm text-muted">{[row.type, row.area].filter(Boolean).join(", ")}</p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className={`rounded-md px-2 py-1 text-xs font-medium ${row.websiteStatus === "none" ? "bg-accent text-on-accent"
                : row.websiteStatus === "social" ? "bg-accent/15" : "border border-line text-muted"}`}>
                {WEBSITE[row.websiteStatus]}
              </span>
              {row.rating && <span className="flex items-center gap-1"><Star size={14} className="fill-current text-warn" aria-hidden />{row.rating.toFixed(1)}</span>}
              {row.reviewCount && <span className="text-muted">{row.reviewCount} reviews</span>}
              <span className="text-muted">Status: {STATUS_LABELS[row.status]}</span>
              {row.attempts > 0 && (
                <span className={row.attempts >= 3 ? "font-medium text-warn" : "text-muted"}>
                  Tried {row.attempts}x{row.attempts >= 3 ? ", maybe stop" : ""}
                </span>
              )}
            </p>
            {row.address && <p className="mt-2 text-sm">{row.address}</p>}
            {row.followUp && <p className="mt-1 text-sm text-muted">Follow up {row.followUp}</p>}
          </div>

          {blocked ? (
            <p className="panel p-4 text-sm text-warn">Marked {STATUS_LABELS[row.status].toLowerCase()}. Do not call or message.</p>
          ) : (
            <div className="grid gap-2">
              {row.phone && (
                <a className="btn-primary h-16 text-lg" href={telHref(row.phone)}>
                  <Phone size={20} aria-hidden />Call {row.phone}
                </a>
              )}
              {row.mobile && <LanguagePicker />}
              <div className="flex gap-2">
                {row.mobile && (
                  <a className={BIG} href={whatsappUrl(row, message, lang)} target="_blank" rel="noreferrer">
                    <MessageCircle size={18} aria-hidden />WhatsApp
                  </a>
                )}
                <a className={BIG} href={directionsUrl(row)} target="_blank" rel="noreferrer">
                  <Navigation size={18} aria-hidden />Directions
                </a>
                {safeHref(row.sourceUrl) && (
                  <a className={BIG} href={row.sourceUrl} target="_blank" rel="noreferrer">
                    <MapPin size={18} aria-hidden />Maps
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <h3 className="text-sm font-medium">After the call</h3>
            <div className="grid grid-cols-2 gap-2">
              {OUTCOMES.map((s) => (
                <button key={s} className="btn h-12" aria-pressed={row.status === s}
                  onClick={() => {
                    const retry = RETRY.has(s) && (!row.followUp || row.followUp <= today());
                    onChange(row.id, { status: s, ...(retry ? { followUp: addDays(1) } : {}) });
                    go(i + 1);
                  }}>
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Follow up in</span>
              {[3, 7, 30].map((d) => (
                <button key={d} className="btn" onClick={() => onChange(row.id, { followUp: addDays(d) })}>{d} days</button>
              ))}
            </div>
            <label className="grid gap-1 text-sm font-medium">Notes
              <textarea className="control min-h-20 py-2" value={row.notes}
                onChange={(e) => onChange(row.id, { notes: e.target.value })} />
            </label>
          </div>

          <div className="mt-auto flex gap-2">
            <button className="btn h-12 flex-1" disabled={i === 0} onClick={() => go(i - 1)}>
              <ChevronLeft size={18} aria-hidden />Previous
            </button>
            <button className="btn-primary h-12 flex-1" disabled={i >= queue.length - 1} onClick={() => go(i + 1)}>
              Next<ChevronRight size={18} aria-hidden />
            </button>
          </div>
        </div>
      ) : (
        <p className="p-6 text-sm">No leads left in this queue.</p>
      )}
    </dialog>
  );
}
