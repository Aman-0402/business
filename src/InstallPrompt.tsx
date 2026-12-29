import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";

const HIDDEN_UNTIL = "business-leads-install-hidden";
const WAIT_MS = 4500; // after the opening screen is gone
const HIDE_DAYS = 14;

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// The browser fires this once, early. Keep it until the banner is ready.
let saved: InstallEvent | null = null;
const listeners = new Set<() => void>();
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  saved = e as InstallEvent;
  listeners.forEach((f) => f());
});

const onPhone = () => matchMedia("(max-width: 767px) and (pointer: coarse)").matches;
const installed = () =>
  matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
const onIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

/**
 * Phones only: offers to put the app on the home screen.
 * Android Chrome gets a one-tap Install button. iPhone has no such button, so it shows the steps.
 * Not shown when already installed, and hidden for 14 days after Not now.
 */
export default function InstallPrompt() {
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);

  useEffect(() => {
    if (!onPhone() || installed()) return;
    if (Number(localStorage.getItem(HIDDEN_UNTIL)) > Date.now()) return;
    const timer = setTimeout(() => setOpen(true), WAIT_MS);
    const again = () => tick((n) => n + 1);
    listeners.add(again);
    const done = () => { setOpen(false); saved = null; };
    window.addEventListener("appinstalled", done);
    return () => { clearTimeout(timer); listeners.delete(again); window.removeEventListener("appinstalled", done); };
  }, []);

  const hide = () => {
    localStorage.setItem(HIDDEN_UNTIL, String(Date.now() + HIDE_DAYS * 86_400_000));
    setOpen(false);
  };
  const install = async () => {
    if (!saved) return;
    const ev = saved;
    saved = null;
    await ev.prompt();
    const { outcome } = await ev.userChoice;
    if (outcome === "accepted") setOpen(false); else hide();
  };

  const ios = onIos();
  // No native prompt and not an iPhone (for example Firefox): nothing useful to offer.
  if (!open || (!saved && !ios)) return null;

  return (
    <section role="dialog" aria-label="Install Business Leads"
      className="panel fixed inset-x-3 bottom-3 z-50 grid gap-3 p-4 shadow-lg">
      <div className="flex items-start gap-3">
        <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width={44} height={44} className="size-11 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Install Business Leads</p>
          <p className="text-sm text-muted">Opens from your home screen, full screen, and works without a signal.</p>
        </div>
        <button className="btn size-11 px-0" aria-label="Close" onClick={hide}><X size={18} aria-hidden /></button>
      </div>
      {saved ? (
        <div className="flex gap-2">
          <button className="btn-primary flex-1" onClick={install}><Download size={16} aria-hidden />Install app</button>
          <button className="btn" onClick={hide}>Not now</button>
        </div>
      ) : (
        <>
          <ol className="grid gap-1.5 text-sm">
            <li className="flex items-center gap-2">1. Tap <Share size={16} aria-label="Share" /> in Safari's toolbar.</li>
            <li className="flex items-center gap-2">2. Choose <SquarePlus size={16} aria-hidden /><b>Add to Home Screen</b></li>
          </ol>
          <button className="btn" onClick={hide}>Got it</button>
        </>
      )}
    </section>
  );
}
