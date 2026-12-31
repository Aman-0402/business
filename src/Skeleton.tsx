/** Shown while leads are read from the browser: the shape of the dashboard, so nothing jumps when it arrives. */
export default function Skeleton({ error, onReload }: { error?: string; onReload: () => void }) {
  if (error) {
    return (
      <div role="alert" className="mx-auto grid max-w-md gap-3 p-8 text-center">
        <p className="text-lg font-semibold">Could not open your leads</p>
        <p className="text-sm text-muted">{error}</p>
        <button className="btn-primary mx-auto" onClick={onReload}>Reload</button>
      </div>
    );
  }
  return (
    <div role="status" aria-busy="true" className="mx-auto max-w-[1760px] lg:grid lg:grid-cols-[clamp(18rem,22vw,22rem)_minmax(0,1fr)]">
      <span className="sr-only">Loading leads</span>
      <div className="m-3 hidden h-[calc(100dvh-1.5rem)] rounded-2xl bg-side p-4 lg:block" aria-hidden>
        <div className="flex items-center gap-3 px-2">
          <div className="skeleton-dark size-10 rounded-xl" />
          <div className="grid flex-1 gap-2"><div className="skeleton-dark h-4 w-32 rounded" /><div className="skeleton-dark h-3 w-24 rounded" /></div>
        </div>
        <div className="mt-8 grid gap-3">
          {Array.from({ length: 9 }, (_, i) => <div key={i} className="skeleton-dark h-8 rounded-lg" />)}
        </div>
      </div>
      <div className="grid min-w-0 content-start gap-4 px-4 py-3 lg:px-6" aria-hidden>
        <div className="flex items-center gap-3">
          <div className="skeleton size-11 rounded-xl lg:hidden" />
          <div className="skeleton h-8 w-40 rounded" />
          <div className="ml-auto flex gap-2"><div className="skeleton h-11 w-28 rounded-xl" /><div className="skeleton size-11 rounded-xl" /></div>
        </div>
        <div className="skeleton h-11 rounded-xl" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
        </div>
        <div className="grid gap-2">
          {Array.from({ length: 7 }, (_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      </div>
    </div>
  );
}
