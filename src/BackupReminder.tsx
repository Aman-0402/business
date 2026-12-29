import { useEffect, useState } from "react";
import { HardDriveDownload } from "lucide-react";
import type { Crm } from "./types";

export const BACKUP_AT = "business-leads-backup-at";
const SNOOZE = "business-leads-backup-snooze";
const AFTER_CHANGES = 30;
const AFTER_DAYS = 7;
const DAY = 86_400_000;

const read = (key: string) => Number(localStorage.getItem(key)) || 0;

/** Marks now as the last backup. Call it whenever a backup file is downloaded. */
export const markBackedUp = () => { try { localStorage.setItem(BACKUP_AT, String(Date.now())); } catch { /* storage full */ }
  window.dispatchEvent(new Event("backup-done"));
};

/** Notes and statuses live only in this browser. This asks for a backup after 30 changes, or a week with any. */
export default function BackupReminder({ crm, onBackup }: { crm: Record<string, Crm>; onBackup: () => void }) {
  const [snoozed, setSnoozed] = useState(() => read(SNOOZE) > Date.now());
  const [, redraw] = useState(0);
  useEffect(() => {
    const again = () => redraw((n) => n + 1);
    window.addEventListener("backup-done", again);
    return () => window.removeEventListener("backup-done", again);
  }, []);
  const last = read(BACKUP_AT);
  const changes = Object.values(crm).filter((c) => c.at && Date.parse(c.at) > last).length;
  const week = last > 0 ? Date.now() - last >= AFTER_DAYS * DAY : false;
  if (snoozed || !(changes >= AFTER_CHANGES || (changes > 0 && week))) return null;

  return (
    <div role="status" className="panel flex flex-wrap items-center gap-3 border-accent p-3">
      <HardDriveDownload size={18} className="text-accent" aria-hidden />
      <p className="min-w-0 flex-1 text-sm">
        {changes} {changes === 1 ? "change" : "changes"} to statuses and notes {last ? "since your last backup" : "and no backup yet"}. They live only in this browser.
      </p>
      <button className="btn-primary" onClick={onBackup}>Back up now</button>
      <button className="btn" onClick={() => { localStorage.setItem(SNOOZE, String(Date.now() + DAY)); setSnoozed(true); }}>Remind me tomorrow</button>
    </div>
  );
}
