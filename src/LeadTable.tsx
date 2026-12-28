import { Globe, MapPin, MessageCircle, Navigation, Phone, Star } from "lucide-react";
import { STATUSES, UNREACHABLE, WEBSITE, directionsUrl, isDue, whatsappUrl } from "./data.js";
import { safeHref, telHref } from "./LeadPanel";
import type { Crm, Row } from "./types";
import { STATUS_LABELS } from "./ui";

type Props = {
  rows: Row[];
  message: string;
  onOpen: (id: string) => void;
  onChange: (id: string, change: Crm) => void;
  /** Ticked leads and the tick handler. Leave both out for a list without ticks. */
  selected?: Set<string>;
  onSelect?: (id: string) => void;
};

const GRID = "lg:grid lg:grid-cols-[minmax(0,1fr)_6rem_9rem_6.5rem_11rem_10rem] lg:items-center lg:gap-3";
/** Icon over label on phones, icon only in the desktop table. */
const ACTION = "btn h-14 flex-1 flex-col gap-1 px-1 text-xs lg:size-9 lg:flex-none lg:px-0";
const LABEL = "lg:hidden";

const initials = (name: string) =>
  name.split(/\s+/).map((w) => w.match(/[\p{L}\p{N}]/u)?.[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();

export default function LeadTable({ rows, message, onOpen, onChange, selected, onSelect }: Props) {
  return (
    <div className="panel overflow-hidden">
      <div className={`hidden border-b border-line px-4 py-2 text-sm text-muted ${GRID}`} aria-hidden>
        <span>Business</span><span>Area</span><span>Website</span><span>Rating</span><span>Contact</span><span>Status</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map((row) => {
          const blocked = UNREACHABLE.includes(row.status);
          return (
            <li key={row.id} className={`grid grid-cols-2 gap-2 px-4 py-3 hover:bg-bg ${selected?.has(row.id) ? "bg-accent/8" : ""} ${GRID}`}>
              <div className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1">
                {onSelect && (
                  <label className="-m-2 grid size-11 shrink-0 cursor-pointer place-items-center">
                    <input type="checkbox" className="size-5 accent-[var(--accent)]" aria-label={`Select ${row.name}`}
                      checked={selected?.has(row.id) ?? false} onChange={() => onSelect(row.id)} />
                  </label>
                )}
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent/12 text-sm font-semibold text-accent" aria-hidden>
                  {initials(row.name)}
                </span>
                <button className="group min-h-11 min-w-0 flex-1 cursor-pointer text-left" title={row.name}
                  onClick={() => onOpen(row.id)}>
                  <span className="block truncate font-medium group-hover:text-accent">{row.name}</span>
                  <span className="block truncate text-sm text-muted">
                    {row.attempts > 0 && row.status === "no answer" && (
                      <span className={row.attempts >= 3 ? "font-medium text-warn" : ""}>Tried {row.attempts}x. </span>
                    )}
                    {row.followUp
                      ? <span className={isDue(row) ? "font-medium text-warn" : ""}>Follow up {row.followUp}</span>
                      : row.notes || row.type}
                  </span>
                </button>
                <button className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-bg pointer-fine:size-9"
                  aria-pressed={row.starred} aria-label={row.starred ? `Remove star from ${row.name}` : `Star ${row.name}`}
                  onClick={() => onChange(row.id, { starred: !row.starred })}>
                  <Star size={18} className={row.starred ? "fill-current text-warn" : "text-muted"} aria-hidden />
                </button>
              </div>
              <span className="text-sm">{row.area}</span>
              <span className="justify-self-start">
                <span className={`inline-block rounded-md px-2 py-1 text-xs font-medium ${
                  row.websiteStatus === "none" ? "bg-accent text-on-accent"
                    : row.websiteStatus === "social" ? "bg-accent/15 text-ink" : "border border-line text-muted"}`}>
                  {WEBSITE[row.websiteStatus]}
                </span>
              </span>
              <span className="col-span-2 flex items-center gap-1 text-sm tabular-nums lg:col-span-1">
                {row.rating ? <><Star size={14} className="fill-current text-warn" aria-hidden />{row.rating.toFixed(1)}</> : "-"}
                {row.reviewCount && <span className="text-muted" title="Google reviews">({row.reviewCount}<span className={LABEL}> reviews</span>)</span>}
              </span>
              <div className="col-span-2 flex gap-2 lg:col-span-1">
                {row.phone && !blocked && (
                  <a className={ACTION} href={telHref(row.phone)} title={row.phone}
                    aria-label={`Call ${row.name}`}><Phone size={18} aria-hidden /><span className={LABEL}>Call</span></a>
                )}
                {row.mobile && !blocked && (
                  <a className={ACTION} href={whatsappUrl(row, message)} target="_blank" rel="noreferrer"
                    title="Open in WhatsApp" aria-label={`WhatsApp ${row.name}`}><MessageCircle size={18} aria-hidden /><span className={LABEL}>WhatsApp</span></a>
                )}
                {safeHref(row.website) && (
                  <a className={ACTION} href={row.website} target="_blank" rel="noreferrer"
                    title={row.website}
                    aria-label={`Visit ${row.websiteStatus === "social" ? "social page" : "website"} of ${row.name}`}>
                    <Globe size={18} aria-hidden /><span className={LABEL}>Website</span>
                  </a>
                )}
                {safeHref(row.sourceUrl) && (
                  <a className={ACTION} href={row.sourceUrl} target="_blank" rel="noreferrer"
                    title="Reviews on Google Maps" aria-label={`Reviews of ${row.name} on Google Maps`}>
                    <MapPin size={18} aria-hidden /><span className={LABEL}>Reviews</span>
                  </a>
                )}
                <a className={`${ACTION} lg:hidden`} href={directionsUrl(row)} target="_blank" rel="noreferrer"
                  aria-label={`Directions to ${row.name}`}>
                  <Navigation size={18} aria-hidden /><span>Directions</span>
                </a>
              </div>
              <select className="control col-span-2 w-full lg:col-span-1" aria-label={`Status of ${row.name}`} value={row.status}
                onChange={(e) => onChange(row.id, { status: e.target.value })}>
                {STATUSES.map((s: string) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
