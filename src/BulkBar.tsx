import StatusPicker from "./StatusPicker";

type Props = {
  count: number; total: number;
  onPage: () => void; onAll: () => void; onClear: () => void;
  onStatus: (status: string) => void; onFollowUp: (day: string) => void; onStar: () => void;
};

/** Sticks to the bottom while leads are ticked, so one change reaches all of them. */
export default function BulkBar({ count, total, onPage, onAll, onClear, onStatus, onFollowUp, onStar }: Props) {
  return (
    <section aria-label="Bulk actions"
      className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-accent bg-surface p-3 shadow-lg">
      <p className="mr-auto text-sm font-medium" role="status">{count} selected</p>
      <button className="btn" onClick={onPage}>Select page</button>
      {count < total && <button className="btn" onClick={onAll}>Select all {total}</button>}
      <button className="btn" onClick={onStar}>Star</button>
      <StatusPicker variant="action" label="Set status for selected leads" onPick={onStatus} />
      <label className="flex items-center gap-2 text-sm text-muted">Follow up
        <input type="date" className="control text-ink" value=""
          onChange={(e) => e.target.value && onFollowUp(e.target.value)} />
      </label>
      <button className="btn" onClick={onClear}>Clear</button>
    </section>
  );
}
