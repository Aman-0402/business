import { Globe, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { STATUSES, WEBSITE, isDue, whatsappUrl } from "./data.js";
import { safeHref, telHref } from "./LeadPanel";
import type { Crm, Row } from "./types";
import { STATUS_LABELS } from "./ui";

type Props = {
  rows: Row[];
  message: string;
  onOpen: (id: string) => void;
  onChange: (id: string, change: Crm) => void;
};

const GRID = "lg:grid lg:grid-cols-[minmax(0,1fr)_6rem_9rem_6.5rem_11rem_10rem] lg:items-center lg:gap-3";
const initials = (name: string) =>
  name.split(/\s+/).map((w) => w.match(/[\p{L}\p{N}]/u)?.[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();

export default function LeadTable({ rows, message, onOpen, onChange }: Props) {
  return (
    <div className="panel overflow-hidden">
      <div className={`hidden border-b border-line px-4 py-2 text-sm text-muted ${GRID}`} aria-hidden>
        <span>Business</span><span>Area</span><span>Website</span><span>Rating</span><span>Contact</span><span>Status</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map((row) => {
          const blocked = row.status === "do not contact";
          return (
            <li key={row.id} className={`grid grid-cols-2 gap-2 px-4 py-3 hover:bg-bg ${GRID}`}>
              <div className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent/12 text-sm font-semibold text-accent" aria-hidden>
                  {initials(row.name)}
                </span>
                <div className="min-w-0">
                  <button className="block max-w-full cursor-pointer truncate text-left font-medium hover:text-accent"
                    title={row.name} onClick={() => onOpen(row.id)}>{row.name}</button>
                  <p className="truncate text-sm text-muted">
                    {row.followUp
                      ? <span className={isDue(row) ? "font-medium text-warn" : ""}>Follow up {row.followUp}</span>
                      : row.notes || row.type}
                  </p>
                </div>
              </div>
              <span className="text-sm">{row.area}</span>
              <span className="justify-self-start">
                <span className={`inline-block rounded-md px-2 py-1 text-xs font-medium ${
                  row.websiteStatus === "none" ? "bg-accent text-on-accent"
                    : row.websiteStatus === "social" ? "bg-accent/15 text-ink" : "border border-line text-muted"}`}>
                  {WEBSITE[row.websiteStatus]}
                </span>
              </span>
              <span className="hidden items-center gap-1 text-sm tabular-nums lg:flex">
                {row.rating ? <><Star size={14} className="fill-current text-warn" aria-hidden />{row.rating.toFixed(1)}</> : "-"}
                {row.reviewCount && <span className="text-muted" title="Google reviews">({row.reviewCount})</span>}
              </span>
              <div className="col-span-2 flex flex-wrap gap-2 lg:col-span-1">
                {row.phone && !blocked && (
                  <a className="btn size-11 px-0 lg:size-9" href={telHref(row.phone)} title={row.phone}
                    aria-label={`Call ${row.name}`}><Phone size={16} aria-hidden /></a>
                )}
                {row.mobile && !blocked && (
                  <a className="btn size-11 px-0 lg:size-9" href={whatsappUrl(row, message)} target="_blank" rel="noreferrer"
                    title="Open in WhatsApp" aria-label={`WhatsApp ${row.name}`}><MessageCircle size={16} aria-hidden /></a>
                )}
                {safeHref(row.website) && (
                  <a className="btn size-11 px-0 lg:size-9" href={row.website} target="_blank" rel="noreferrer"
                    title={row.website}
                    aria-label={`Visit ${row.websiteStatus === "social" ? "social page" : "website"} of ${row.name}`}>
                    <Globe size={16} aria-hidden />
                  </a>
                )}
                {safeHref(row.sourceUrl) && (
                  <a className="btn size-11 px-0 lg:size-9" href={row.sourceUrl} target="_blank" rel="noreferrer"
                    title="Reviews on Google Maps" aria-label={`Reviews of ${row.name} on Google Maps`}>
                    <MapPin size={16} aria-hidden />
                  </a>
                )}
              </div>
              <select className="control w-full" aria-label={`Status of ${row.name}`} value={row.status}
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
