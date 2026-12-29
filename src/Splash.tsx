import { useEffect, useRef, useState } from "react";

const SEEN = "business-leads-splash";
const SHOW_MS = 2800; // how long the logo shows once it is on screen
const GIVE_UP_MS = 7000; // never keep the dashboard waiting longer than this

/** Phones only: a small touch screen, not a laptop with a touch panel. */
const onPhone = () => matchMedia("(max-width: 767px) and (pointer: coarse)").matches;

/**
 * The opening screen on phones: the 3D logo spins in, then the dashboard appears.
 * Shows once per visit. Tap anywhere to skip. The 3D code loads only here.
 */
export default function Splash() {
  const [open, setOpen] = useState(() => {
    if (!onPhone() || sessionStorage.getItem(SEEN)) return false;
    sessionStorage.setItem(SEEN, "1");
    return true;
  });
  const [leaving, setLeaving] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false); // the logo is on screen: now the show time counts
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useRef(matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (!open) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    // The logo code is loaded now, not with the dashboard.
    import("./logo3d.js")
      .then(({ mountLogo }) => {
        if (cancelled || !canvas.current) return;
        try {
          stop = mountLogo(canvas.current, { intro: !reduced.current, still: reduced.current }).stop;
        } catch {
          setFallback(true); // no WebGL: show the flat icon instead
        }
        setReady(true);
      })
      .catch(() => { setFallback(true); setReady(true); });
    // If the code is slow to arrive (weak signal), do not hold the dashboard back.
    const giveUp = setTimeout(() => setLeaving(true), GIVE_UP_MS);
    return () => { cancelled = true; clearTimeout(giveUp); stop?.(); };
  }, [open]);

  useEffect(() => {
    if (!ready) return;
    const leave = setTimeout(() => setLeaving(true), reduced.current ? 1200 : SHOW_MS);
    return () => clearTimeout(leave);
  }, [ready]);

  useEffect(() => {
    if (!leaving) return;
    const gone = setTimeout(() => setOpen(false), 450);
    return () => clearTimeout(gone);
  }, [leaving]);

  if (!open) return null;
  return (
    <div role="status" aria-label="Opening Business Leads" onClick={() => setLeaving(true)}
      className={`splash ${ready ? "is-ready" : ""} fixed inset-0 z-[100] grid place-content-center justify-items-center gap-2 transition-opacity duration-[450ms] ${leaving ? "opacity-0" : "opacity-100"}`}>
      <div className="splash-glow" aria-hidden />
      {fallback
        ? <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" className="relative size-40 rounded-[2rem]" />
        : <canvas ref={canvas} aria-hidden className="relative h-72 w-[min(100vw,24rem)]" />}
      <p className="splash-name relative text-lg font-semibold uppercase tracking-[0.2em] text-white">Business Leads</p>
      <p className="splash-tag relative text-sm text-white/70">Local leads, ready to call</p>
      <div className="splash-bar relative mt-4" aria-hidden />
      <button type="button" onClick={() => setLeaving(true)}
        className="absolute bottom-8 min-h-11 rounded-full px-6 text-sm text-white/70 focus-visible:outline-2 focus-visible:outline-white">
        Tap to skip
      </button>
    </div>
  );
}
