import { useEffect, useRef } from "react";
import { LifeBuoy, MessageCircle, Phone, Star, X } from "lucide-react";
import { DEFAULT_MESSAGE, UNREACHABLE, WEBSITE, directionsUrl, filledMessage, whatsappUrl } from "./data.js";
import { inLanguage, messageFor } from "./messages.js";
import LanguagePicker from "./LanguagePicker";
import { useLanguage } from "./language";
import type { Crm, Row } from "./types";
import CopyButton from "./CopyButton";
import PlanPdf from "./PlanPdf";
import StatusPicker from "./StatusPicker";
import { STATUS_LABELS } from "./ui";

/** Where an intern or the admin gets help. */
const HELP_NUMBER = "9852104967";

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

  const step = (n: number) => <span className="grid size-7 flex-none place-items-center rounded-full bg-accent text-sm font-semibold text-white" aria-hidden>{n}</span>;

  return (
    <dialog ref={ref} className="fullpage" onClose={onClose} aria-labelledby="lead-name">
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="min-w-0">
            <h2 id="lead-name" className="text-lg font-semibold leading-tight text-balance lg:text-xl">{row.name}</h2>
            <p className="text-sm text-muted">
              {row.type || row.category}{row.rating ? `, rated ${row.rating}` : ""}{row.district ? `, ${row.district}` : ""}
              {row.attempts > 0 && <> · Did not pick up {row.attempts} {row.attempts === 1 ? "time" : "times"}</>}
            </p>
          </div>
          <div className="flex flex-none gap-2">
            <button className="btn size-11 px-0" aria-pressed={row.starred}
              aria-label={row.starred ? "Remove star" : "Star this lead"} onClick={() => onChange({ starred: !row.starred })}>
              <Star size={18} className={row.starred ? "fill-current text-warn" : ""} aria-hidden />
            </button>
            <button className="btn min-h-11 px-4" onClick={() => ref.current?.close()}><X size={18} aria-hidden />Close</button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[90rem] items-start gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-6 lg:p-8">
        <div className="grid gap-5">
          <section className="panel grid gap-4 p-4 lg:p-5" aria-labelledby="step-call">
            <h3 id="step-call" className="flex items-center gap-2 text-base font-semibold">{step(1)}Call the business</h3>
            <dl className="grid grid-cols-[5rem_1fr] gap-x-3 gap-y-2 text-sm">
              <dt className="text-muted">Address</dt><dd>{row.address || "Not listed"}</dd>
              <dt className="text-muted">Phone</dt><dd className="font-medium tabular-nums">{row.phone || "Not listed"}</dd>
              <dt className="text-muted">Website</dt>
              <dd>{row.website && safeHref(row.website)
                ? <a className="link break-all" href={row.website} target="_blank" rel="noreferrer">{row.website}</a>
                : WEBSITE.none}</dd>
            </dl>
            <div className="flex flex-wrap gap-2">
              {row.phone && !blocked && <a className="btn-primary min-h-12 px-6 text-base" href={telHref(row.phone)}>Call now</a>}
              {safeHref(row.website) && (
                <a className="btn" href={row.website} target="_blank" rel="noreferrer">
                  {row.websiteStatus === "social" ? "Visit social page" : "Visit website"}
                </a>
              )}
              <a className="btn" href={directionsUrl(row)} target="_blank" rel="noreferrer">Get directions</a>
              {safeHref(row.sourceUrl) && <a className="btn" href={row.sourceUrl} target="_blank" rel="noreferrer">Reviews on Google Maps</a>}
            </div>
          </section>

          <section className="panel grid gap-4 p-4 lg:p-5" aria-labelledby="step-result">
            <h3 id="step-result" className="flex items-center gap-2 text-base font-semibold">{step(2)}Write what happened</h3>
            <StatusPicker value={row.status} onPick={(status) => onChange({ status })} />
            <label className="grid gap-1 text-sm font-medium">Follow up on
              <input type="date" className="control" value={row.followUp} onChange={(e) => onChange({ followUp: e.target.value })} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Notes and remarks
              <textarea className="control min-h-28 py-2" placeholder="What did they say? Which plan? What budget?" value={row.notes} onChange={(e) => onChange({ notes: e.target.value })} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Google review count
              <input className="control" inputMode="numeric" placeholder="From the Google Maps page" value={row.reviewCount}
                onChange={(e) => onChange({ reviewCount: e.target.value.replace(/\D/g, "") })} />
            </label>
            <details className="rounded-lg border border-line p-3">
              <summary className="cursor-pointer text-sm font-medium">Fix details (wrong name, phone, website or address)</summary>
              <div className="mt-3 grid gap-3">
                {FIX_FIELDS.map(([field, text]) => (
                  <label key={field} className="grid gap-1 text-sm font-medium">{text}
                    <input className="control" value={row[field]} onChange={(e) => onChange({ edit: { ...row.edit, [field]: e.target.value } })} />
                  </label>
                ))}
                <p className="text-sm text-muted">The original is kept. Your correction is sent to the admin to check.</p>
              </div>
            </details>
          </section>
        </div>

        <div className="grid gap-5">
          <section className="panel grid gap-3 p-4 lg:p-5" aria-labelledby="step-send">
            <div>
              <h3 id="step-send" className="flex items-center gap-2 text-base font-semibold">{step(3)}What you are sending on WhatsApp</h3>
              <p className="mt-1 text-sm text-muted">This is exactly what {row.name} will get. Choose the language, read it, then send it by hand.</p>
            </div>
            {blocked ? (
              <p className="text-sm text-warn">Marked {STATUS_LABELS[row.status].toLowerCase()}. Call and WhatsApp are hidden.</p>
            ) : row.mobile ? (
              <>
                <LanguagePicker />
                <div className="grid gap-1">
                  <p className="text-sm font-medium">Message</p>
                  <div className="max-h-[32rem] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed" aria-label="Message to send" tabIndex={0}>
                    {filledMessage(row, message, lang)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a className="btn-primary min-h-12 px-6 text-base" href={whatsappUrl(row, message, lang)} target="_blank" rel="noreferrer">Open in WhatsApp</a>
                  <CopyButton text={filledMessage(row, message, lang)} label="Copy message" />
                </div>
                <details className="rounded-lg border border-line p-3">
                  <summary className="cursor-pointer text-sm font-medium">Change this text (for every lead)</summary>
                  <div className="mt-3 grid gap-2">
                    <textarea className="control min-h-48 py-2" aria-label="Message text" value={inLanguage(messageFor(row, message), lang)} onChange={(e) => onMessage(e.target.value)} />
                    <p className="text-sm text-muted">
                      {"{name}"} becomes the business name.{" "}
                      {message === DEFAULT_MESSAGE ? "Each category has its own text. Edit it and it replaces the text for every lead." : "Your text is used for every lead."}
                      {message !== DEFAULT_MESSAGE && <> <button type="button" className="link cursor-pointer" onClick={() => onMessage(DEFAULT_MESSAGE)}>Back to category texts</button></>}
                    </p>
                  </div>
                </details>
              </>
            ) : (
              <p className="text-sm text-muted">No mobile number is listed, so WhatsApp is not possible. Use Call.</p>
            )}
          </section>

          <section className="panel p-4 lg:p-5" aria-label="Plans and samples to send">
            <PlanPdf key={row.id} row={row} />
          </section>
        </div>
      </div>

      <div className="mx-auto grid max-w-[90rem] gap-4 px-4 pb-8 lg:px-8">
        <section className="panel grid gap-3 border-2 border-accent/40 p-4 sm:grid-cols-[1fr_auto] sm:items-center lg:p-5" aria-labelledby="help-title">
          <div className="flex items-start gap-3">
            <span className="grid size-11 flex-none place-items-center rounded-full bg-accent/10 text-accent" aria-hidden><LifeBuoy size={22} /></span>
            <div>
              <h3 id="help-title" className="text-base font-semibold">Help</h3>
              <p className="mt-0.5 text-sm text-muted">If you need any help, contact <b className="text-ink">{HELP_NUMBER}</b>. Call or message, any time.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className="btn-primary min-h-11" href={`tel:+91${HELP_NUMBER}`}><Phone size={16} aria-hidden />Call {HELP_NUMBER}</a>
            <a className="btn min-h-11" href={`https://wa.me/91${HELP_NUMBER}?text=${encodeURIComponent(`Help needed with ${row.name}`)}`} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden />WhatsApp</a>
          </div>
        </section>
        {!locked && (
          <button className="btn self-start text-warn"
            onClick={() => window.confirm(`Delete ${row.name}? It will not return on the next import.`) && onRemove()}>
            Delete lead
          </button>
        )}
      </div>
    </dialog>
  );
}
