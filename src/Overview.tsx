import { BellRing, Building2, GlobeLock, Trophy, type LucideIcon } from "lucide-react";
import { WEBSITE, isDue } from "./data.js";
import type { Row } from "./types";
import type { Filter } from "./ui";

/** One hue, dark to light: the darker the segment, the bigger the opportunity. */
const FILL: Record<string, string> = { none: "bg-accent", social: "bg-accent/55", website: "bg-muted/30" };

type Props = {
  /** Leads matching every filter. */
  view: Row[];
  /** The same, ignoring the website filter, so every website choice keeps its count. */
  forWebsite: Row[];
  /** The same, ignoring the area filter. */
  forArea: Row[];
  filter: Filter;
  apply: (next: Partial<Filter>) => void;
};

const percent = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

export default function Overview({ view, forWebsite, forArea, filter, apply }: Props) {
  const noSite = view.filter((r) => r.websiteStatus !== "website");
  const gapRows = forWebsite.filter((r) => r.websiteStatus !== "website");
  const split = Object.entries(WEBSITE as Record<string, string>).map(([key, label]) => ({
    key, label, n: forWebsite.filter((r) => r.websiteStatus === key).length,
  }));
  const areas = Object.entries(forArea.filter((r) => r.websiteStatus !== "website").reduce<Record<string, number>>(
    (acc, r) => ({ ...acc, [r.area]: (acc[r.area] ?? 0) + 1 }), {},
  )).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const count = (status: string) => view.filter((r) => r.status === status).length;
  const due = view.filter((r) => isDue(r)).length;

  const stats: { label: string; value: number; hint: string; Icon: LucideIcon; on: boolean; click: () => void }[] = [
    { label: "Businesses", value: view.length, hint: "match your filters", Icon: Building2,
      on: !filter.status && !filter.due, click: () => apply({ status: "", due: false }) },
    { label: "Without own website", value: noSite.length, hint: `${percent(noSite.length, view.length)}% of this view`, Icon: GlobeLock,
      on: filter.website === "gap", click: () => apply({ website: filter.website === "gap" ? "" : "gap" }) },
    { label: "Follow-ups due", value: due, hint: `${count("interested")} interested`, Icon: BellRing,
      on: filter.due, click: () => apply({ due: !filter.due, status: "" }) },
    { label: "Won", value: count("won"), hint: `${count("contacted")} contacted`, Icon: Trophy,
      on: filter.status === "won", click: () => apply({ status: filter.status === "won" ? "" : "won", due: false }) },
  ];

  return (
    <div className="grid gap-4">
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <button aria-pressed={s.on} onClick={s.click}
              className="panel flex h-full w-full cursor-pointer items-start justify-between gap-3 p-4 text-left hover:border-accent aria-pressed:border-accent">
              <span>
                <span className="block text-sm text-muted">{s.label}</span>
                <span className="mt-1 block text-3xl font-semibold tabular-nums">{s.value}</span>
                <span className="block text-sm text-muted">{s.hint}</span>
              </span>
              <span className="hidden size-10 place-items-center rounded-lg bg-accent/12 text-accent sm:grid" aria-hidden>
                <s.Icon size={20} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 xl:grid-cols-[3fr_2fr]">
        <section className="panel flex flex-col p-5">
          <h2 className="font-semibold">Website gap</h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-semibold">{percent(gapRows.length, forWebsite.length)}%</span>
            <span className="text-sm text-muted">have no website of their own</span>
          </p>
          <div className="my-4 flex h-3 gap-0.5 overflow-hidden rounded-sm" aria-hidden>
            {split.filter((s) => s.n > 0).map((s) => (
              <div key={s.key} className={FILL[s.key]} style={{ flexGrow: s.n }} title={`${s.label}: ${s.n}`} />
            ))}
          </div>
          <div className="mt-auto grid gap-2 sm:grid-cols-3">
            {split.map((s) => (
              <button key={s.key} className="btn chip justify-start" aria-pressed={filter.website === s.key}
                onClick={() => apply({ website: filter.website === s.key ? "" : s.key })}>
                <span className={`size-3 shrink-0 rounded-sm ${FILL[s.key]}`} aria-hidden />
                <span className="truncate">{s.label}</span>
                <span className="ml-auto tabular-nums">{s.n}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel p-5">
          <h2 className="font-semibold">Where to visit</h2>
          <p className="text-sm text-muted">Areas with the most businesses lacking a website</p>
          <ul className="mt-3 grid gap-1">
            {areas.map(([area, n]) => (
              <li key={area}>
                <button aria-pressed={filter.area === area}
                  onClick={() => apply({ area: filter.area === area ? "" : area })}
                  className="grid min-h-9 w-full cursor-pointer grid-cols-[6.5rem_1fr_2.5rem] items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-bg aria-pressed:bg-bg aria-pressed:font-semibold">
                  <span className="truncate">{area}</span>
                  <span className="h-2">
                    <span className="block h-full rounded-r-sm bg-accent" style={{ width: `${(n / areas[0][1]) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums">{n}</span>
                </button>
              </li>
            ))}
            {!areas.length && <li className="text-sm text-muted">Every business here has a website.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
