import { Building2, GlobeLock, MessagesSquare, Trophy, type LucideIcon } from "lucide-react";
import { WEBSITE, isDue } from "./data.js";
import type { Row } from "./types";
import type { Filter } from "./ui";

/** One hue, dark to light: the darker the segment, the bigger the opportunity. */
const FILL: Record<string, string> = { none: "bg-accent", social: "bg-accent/55", website: "bg-muted/30" };

type Props = { scope: Row[]; filter: Filter; apply: (next: Partial<Filter>) => void };

const percent = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

export default function Overview({ scope, filter, apply }: Props) {
  const count = (status: string) => scope.filter((r) => r.status === status).length;
  const split = Object.entries(WEBSITE as Record<string, string>).map(([key, label]) => ({
    key, label, n: scope.filter((r) => r.websiteStatus === key).length,
  }));
  const noSite = scope.filter((r) => r.websiteStatus !== "website");
  const areas = Object.entries(noSite.reduce<Record<string, number>>(
    (acc, r) => ({ ...acc, [r.area]: (acc[r.area] ?? 0) + 1 }), {},
  )).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const stats: [string, number, string, LucideIcon][] = [
    ["Businesses", scope.length, "in this view", Building2],
    ["Without own website", noSite.length, "your best leads", GlobeLock],
    ["In conversation", count("contacted") + count("interested"), `${count("interested")} interested`, MessagesSquare],
    ["Won", count("won"), `${scope.filter((r) => isDue(r)).length} follow-ups due`, Trophy],
  ];

  return (
    <div className="grid gap-4">
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([label, value, hint, Icon]) => (
          <div key={label} className="panel flex items-start justify-between gap-3 p-4">
            <div>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 text-3xl font-semibold">{value}</dd>
              <dd className="text-sm text-muted">{hint}</dd>
            </div>
            <span className="hidden size-10 place-items-center rounded-lg bg-accent/12 text-accent sm:grid" aria-hidden>
              <Icon size={20} />
            </span>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 xl:grid-cols-[3fr_2fr]">
        <section className="panel flex flex-col p-5">
          <h2 className="font-semibold">Website gap</h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-semibold">{percent(noSite.length, scope.length)}%</span>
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
