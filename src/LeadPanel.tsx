import { useEffect, useRef } from "react";
import { Star } from "lucide-react";
import { DEFAULT_MESSAGE, UNREACHABLE, WEBSITE, directionsUrl, filledMessage, whatsappUrl } from "./data.js";
import { inLanguage, messageFor } from "./messages.js";
import LanguagePicker from "./LanguagePicker";
import { useLanguage } from "./language";
import type { Crm, Row } from "./types";
import CopyButton from "./CopyButton";
import PlanPdf from "./PlanPdf";
import StatusPicker from "./StatusPicker";
import { STATUS_LABELS } from "./ui";

export const safeHref = (url: string) => (/^https?:\/\//i.test(url) ? url : undefined);
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

type Props = {
  row: Row;
  message: string;
  onMessage: (text: string) => void;
  onChange: (change: Crm) => void;
  onRemove: () => void;
  onClose: () => void;
  /** An intern cannot delete leads. */
  locked?: boolean;
};

const FIX_FIELDS = [["name", "Business name"], ["phone", "Phone"], ["website", "Website"], ["address", "Address"]] as const;

export default function LeadPanel({ row, message, onMessage, onChange, onRemove, onClose, locked }: Props) {
  const lang = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const blocked = UNREACHABLE.includes(row.status);

  return (
    <dialog ref={ref} className="sheet" onClose={onClose} aria-labelledby="lead-name"
      onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="flex min-h-full flex-col gap-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="lead-name" className="text-lg font-semibold leading-tight text-balance">{row.name}</h2>
            <p className="text-sm text-muted">{row.type || row.category}{row.rating ? `, rated ${row.rating}` : ""}</p>
            {row.attempts > 0 && <p className="text-sm text-muted">Did not pick up {row.attempts} {row.attempts === 1 ? "time" : "times"}</p>}
          </div>
          <div className="flex gap-2">
            <button className="btn size-11 px-0 pointer-fine:size-9" aria-pressed={row.starred}
              aria-label={row.starred ? "Remove star" : "Star this lead"} onClick={() => onChange({ starred: !row.starred })}>
              <Star size={18} className={row.starred ? "fill-current text-warn" : ""} aria-hidden />
            </button>
            <button className="btn" onClick={() => ref.current?.close()}>Close</button>
          </div>
        </div>

        <dl className="grid grid-cols-[5rem_1fr] gap-x-3 gap-y-2 text-sm">
          <dt className="text-muted">Address</dt><dd>{row.address || "Not listed"}</dd>
          <dt className="text-muted">Phone</dt><dd>{row.phone || "Not listed"}</dd>
          <dt className="text-muted">Website</dt>
          <dd>{row.website && safeHref(row.website)
            ? <a className="link break-all" href={row.website} target="_blank" rel="noreferrer">{row.website}</a>
            : WEBSITE.none}</dd>
        </dl>

        <div className="flex flex-wrap gap-2">
          {row.phone && !blocked && <a className="btn-primary" href={telHref(row.phone)}>Call</a>}
          {safeHref(row.website) && (
            <a className="btn" href={row.website} target="_blank" rel="noreferrer">
              {row.websiteStatus === "social" ? "Visit social page" : "Visit website"}
            </a>
          )}
          <a className="btn" href={directionsUrl(row)} target="_blank" rel="noreferrer">Get directions</a>
          {safeHref(row.sourceUrl) && <a className="btn" href={row.sourceUrl} target="_blank" rel="noreferrer">Reviews on Google Maps</a>}
        </div>

        <StatusPicker value={row.status} onPick={(status) => onChange({ status })} />
        <label className="grid gap-1 text-sm font-medium">Google review count
          <input className="control" inputMode="numeric" placeholder="From the Google Maps page" value={row.reviewCount}
            onChange={(e) => onChange({ reviewCount: e.target.value.replace(/\D/g, "") })} />
        </label>
        <label className="grid gap-1 text-sm font-medium">Follow up on
          <input type="date" className="control" value={row.followUp} onChange={(e) => onChange({ followUp: e.target.value })} />
        </label>
        <label className="grid gap-1 text-sm font-medium">Notes and remarks
          <textarea className="control min-h-24 py-2" value={row.notes} onChange={(e) => onChange({ notes: e.target.value })} />
        </label>

        <details className="panel p-3">
          <summary className="cursor-pointer text-sm font-medium">Fix details</summary>
          <div className="mt-3 grid gap-3">
            {FIX_FIELDS.map(([field, text]) => (
              <label key={field} className="grid gap-1 text-sm font-medium">{text}
                <input className="control" value={row[field]} onChange={(e) => onChange({ edit: { ...row.edit, [field]: e.target.value } })} />
              </label>
            ))}
            <p className="text-sm text-muted">The original is kept. Your correction is sent to the admin to check.</p>
          </div>
        </details>

        {blocked ? (
          <p className="text-sm text-warn">Marked {STATUS_LABELS[row.status].toLowerCase()}. Call and WhatsApp are hidden.</p>
        ) : row.mobile && (
          <div className="grid gap-2">
            <LanguagePicker />
            <label className="grid gap-1 text-sm font-medium">WhatsApp message
              <textarea className="control min-h-24 py-2" value={inLanguage(messageFor(row, message), lang)} onChange={(e) => onMessage(e.target.value)} />
            </label>
            <p className="text-sm text-muted">
              {"{name}"} becomes the business name.{" "}
              {message === DEFAULT_MESSAGE
                ? "Each category has its own text. Edit this one and it replaces the text for every lead."
                : "Your text is used for every lead."}
              {message !== DEFAULT_MESSAGE && <> <button type="button" className="link cursor-pointer" onClick={() => onMessage(DEFAULT_MESSAGE)}>Back to category texts</button></>}
            </p>
            <div className="flex flex-wrap gap-2">
              <a className="btn" href={whatsappUrl(row, message, lang)} target="_blank" rel="noreferrer">Open in WhatsApp</a>
              <CopyButton text={filledMessage(row, message, lang)} label="Copy message" />
            </div>
          </div>
        )}

        <PlanPdf key={row.id} row={row} />

        {!locked && (
          <button className="btn mt-auto self-start text-warn"
            onClick={() => window.confirm(`Delete ${row.name}? It will not return on the next import.`) && onRemove()}>
            Delete lead
          </button>
        )}
      </div>
    </dialog>
  );
}
