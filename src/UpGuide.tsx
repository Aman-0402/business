import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Check, Info } from "lucide-react";
import { ADMIN_WHATSAPP_SHOWN } from "./SendDialog";

const SEEN = "business-leads-up-notice";
const HASH = "up-guide";

/** The guide is a page of its own at #up-guide, so the phone's back button returns to the list. */
export function useGuidePage(): [boolean, (open: boolean) => void] {
  const read = () => window.location.hash === `#${HASH}`;
  const [open, setOpen] = useState(read);
  useEffect(() => {
    const on = () => { setOpen(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return [open, (next) => {
    if (next) window.location.hash = HASH;
    else if (read()) window.history.back();
  }];
}

export const noticeSeen = () => sessionStorage.getItem(SEEN) === "1";

type NoticeProps = { onOk: () => void; onMore: () => void };

/** Intern, Uttar Pradesh clinic and pharmacy leads: a short notice when they open their list. */
export function UpNotice({ onOk, onMore }: NoticeProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const done = (more: boolean) => { sessionStorage.setItem(SEEN, "1"); ref.current?.close(); (more ? onMore : onOk)(); };
  return (
    <dialog ref={ref} className="modal" aria-labelledby="up-notice-title" onCancel={() => sessionStorage.setItem(SEEN, "1")} onClose={onOk}>
      <div className="grid gap-4 p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 flex-none place-items-center rounded-full bg-accent/10 text-accent" aria-hidden><Info size={20} /></span>
          <div>
            <h2 id="up-notice-title" className="text-lg font-semibold">Notice: Uttar Pradesh medical leads</h2>
            <p className="mt-1 text-sm text-muted">Your list has clinics and medical stores in Uttar Pradesh. Read this before you call.</p>
          </div>
        </div>
        <ul className="grid gap-2 text-sm">
          <li><b>The rule.</b> The UP FSDA has reportedly asked every retail pharmacy to run its own website: licence, pharmacist details, a weekly stock list and a QR code at the counter.</li>
          <li><b>What you tell them.</b> Shops without a website need one. We have a ready sample built around exactly these points. Explain it simply and do not scare them.</li>
          <li><b>What you sell.</b> The <b>Business plan, ₹20,000 to ₹22,000</b>. The shop updates its weekly stock list itself in a dashboard. Basic ₹12,000 is the budget option.</li>
          <li><b>Never say</b> approved, certified or "the law says you must". Tell them to confirm with their drug inspector.</li>
        </ul>
        <div className="flex flex-wrap justify-end gap-2">
          <button className="btn min-h-11" onClick={() => done(true)}><BookOpen size={16} aria-hidden />Get more info</button>
          <button className="btn-primary min-h-11" onClick={() => done(false)}><Check size={16} aria-hidden />Okay</button>
        </div>
      </div>
    </dialog>
  );
}

const PLANS: [string, string, string, string][] = [
  ["Starter", "₹5,000", "5 pages, about 4 days", "Basics only. Not recommended for a chemist: no easy way to keep the weekly stock list up to date."],
  ["Basic", "₹12,000", "10 to 12 pages, about 8 days", "Budget choice for a chemist. Same pages. The shop sends the stock list every week and we upload it."],
  ["Business", "₹22,000 (₹20,000 to close)", "15 or more pages and a working dashboard, about 16 days", "Best fit. The shop updates its own stock list in the dashboard, any day, and the date shows on the site."],
  ["Premium", "₹35,000+", "As many pages as needed, about 30 days", "Several branches or customer accounts. Mention only if they ask for more."],
];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="panel grid gap-2 p-4 sm:p-5">
    <h2 className="text-base font-semibold">{title}</h2>
    {children}
  </section>
);
const List = ({ items }: { items: string[] }) => <ul className="grid list-disc gap-1.5 pl-5 text-sm">{items.map((t) => <li key={t}>{t}</li>)}</ul>;

/** Intern: the whole brief for selling a website to a UP medical store or clinic. English only. */
export function UpGuideView({ onBack }: { onBack: () => void }) {
  return (
    <article className="grid max-w-3xl gap-4" aria-labelledby="up-guide-title">
      <div className="grid gap-2">
        <button className="btn w-fit" onClick={onBack}><ArrowLeft size={16} aria-hidden />Back to my list</button>
        <h1 id="up-guide-title" className="text-xl font-semibold text-balance">How to sell to UP medical stores and clinics</h1>
        <p className="text-sm text-muted">Read once, then keep this page open while you call. Everything you need is here: what to say, what we offer, how it works.</p>
      </div>

      <Section title="1. Why we are calling">
        <p className="text-sm">The Uttar Pradesh FSDA (food and drug administration) has reportedly ordered every retail pharmacy to run its own website. The shop's website must show:</p>
        <List items={[
          "Shop name and the address of the premises",
          "Drug licence number and the licence holder's name",
          "Pharmacist name, registration number and photo",
          "A stock list, updated every week, with the date",
          "A QR code at the billing counter that opens the website",
        ]} />
        <p className="text-sm">Hospital pharmacies that sell only to their own patients are reported to also show purchase and selling prices. Most shops on your list are plain retail chemists, so you will not need this.</p>
        <p className="rounded-lg border border-line bg-bg p-3 text-sm"><b>Important.</b> This comes from news reports. We have not read the order itself. So we say "the FSDA has asked", never "the law says". If the shop wants to be sure, they should ask their district drug inspector.</p>
      </Section>

      <Section title="2. Who this is for">
        <List items={[
          "Medical stores and chemists in Uttar Pradesh: this is the main pitch. The rule applies to them.",
          "Clinics and hospitals in Uttar Pradesh: the pharmacy rule is not theirs. Do not tell a clinic it must have a website. Pitch the clinic samples (doctors, timings, appointments). If the clinic has its own medical store counter, use the pharmacy pitch for that part.",
          "Opticals and pet clinics: normal pitch, no rule.",
          "Leads outside Uttar Pradesh: never mention the rule.",
        ]} />
      </Section>

      <Section title="3. What to say on the call (about 30 seconds)">
        <blockquote className="grid gap-2 rounded-lg border-l-4 border-accent bg-bg p-3 text-sm">
          <p>"Namaste, I am calling from ARX Infotech. We build websites for medical stores in your city and across India."</p>
          <p>"I wanted to tell you about the Uttar Pradesh FSDA rule. Retail pharmacies have been asked to run a website with the licence, the pharmacist's details and a weekly stock list, and a QR code at the counter."</p>
          <p>"Do you already have a website like that? If not, we have a ready sample that shows exactly these points. Can I send it on WhatsApp so you can have a look?"</p>
        </blockquote>
        <p className="text-sm">If they say yes: open the lead, go to the plans section and press <b>Copy UP pharmacy pitch</b>, then send it on WhatsApp by hand. Later press <b>Copy UP rules list</b> and send that too. English and Hindi can be chosen at the top of that section.</p>
      </Section>

      <Section title="4. What we offer: the four plans">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead><tr className="border-b border-line text-muted"><th className="py-2 pr-3 font-medium">Plan</th><th className="py-2 pr-3 font-medium">Price</th><th className="py-2 pr-3 font-medium">What they get</th><th className="py-2 font-medium">For a chemist</th></tr></thead>
            <tbody>
              {PLANS.map(([name, price, what, note]) => (
                <tr key={name} className={`border-b border-line align-top ${name === "Business" ? "bg-accent/10" : ""}`}>
                  <th scope="row" className="py-2 pr-3 font-semibold">{name}</th><td className="py-2 pr-3 tabular-nums">{price}</td><td className="py-2 pr-3">{what}</td><td className="py-2">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <List items={[
          "Recommend the Business plan first. It is the only one where the shop can keep the weekly stock list up to date by itself.",
          "Every plan: works on phone and computer, call and WhatsApp buttons, hosting free for the first year (free on Starter), free support for 2 months (6 on Premium).",
          "Price is negotiable. For Business, the range is ₹20,000 to ₹22,000. Do not go lower. Ask the admin first.",
          "Payment: 50% to start, 50% on delivery. You do not collect money. The admin does.",
          "Domain name: the shop buys its own, in its own name and with its own ID. The domain and its renewals are the shop's.",
        ]} />
      </Section>

      <Section title="5. How it works for the shop">
        <ol className="grid list-decimal gap-1.5 pl-5 text-sm">
          <li>You call and send the pitch on WhatsApp. One message at a time, by hand. No bulk sending.</li>
          <li>They look at the sample. If they like it, they say which plan.</li>
          <li>You set the lead to <b>Interested</b> (or Meeting set), write a remark with the plan and their budget, and press <b>Send to admin</b>.</li>
          <li>The admin ({ADMIN_WHATSAPP_SHOWN}) takes it from there: follow-up message, payment terms, the build.</li>
          <li>The shop gives us: the licence copy, pharmacist name, registration number and photo, shop photos, logo, and the stock list.</li>
          <li>Business plan takes about 16 days. The admin hands over the site and shows the shop how to update stock.</li>
        </ol>
      </Section>

      <Section title="6. Answers to common questions">
        <dl className="grid gap-2 text-sm">
          {[
            ["Is it really compulsory?", "The FSDA has asked pharmacies to do it, as we know from reports. For the exact rule, please ask your district drug inspector. We build the website that shows these points."],
            ["Does your website make me approved?", "No. A website does not give any approval or certificate. It shows your licence and details the way the order asks. The licence and stock list must be correct, and you keep them up to date."],
            ["It is too costly.", "Offer Basic at ₹12,000. They send the stock list each week and we upload it."],
            ["I have no time to update stock.", "On Business it takes a few minutes in the dashboard. On Basic, they send us the list."],
            ["I will think about it.", "Fine. Send the sample on WhatsApp, note a follow-up date, and call again."],
            ["Who are you?", "ARX Infotech, arxinfotech.in. Show the sample websites. Do not promise anything that is not in this page."],
          ].map(([q, a]) => <div key={q} className="grid gap-0.5"><dt className="font-medium">{q}</dt><dd className="text-muted">{a}</dd></div>)}
        </dl>
      </Section>

      <Section title="7. Do and do not">
        <List items={[
          "Do be polite and short. If they say no, set Not interested and move on.",
          "Do mark Do not contact if they ask you to stop. Never message them again.",
          "Do write a remark after every call. The admin reads them.",
          "Do not say approved, certified, guaranteed or \"the law says\".",
          "Do not promise a price below ₹20,000 for Business, or any delivery date other than the plan's.",
          "Do not send the same message to many people at once.",
        ]} />
      </Section>

      <button className="btn-primary w-fit" onClick={onBack}><ArrowLeft size={16} aria-hidden />Back to my list</button>
    </article>
  );
}
