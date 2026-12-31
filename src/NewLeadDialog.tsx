import { useEffect, useRef, useState } from "react";
import { siteStatus } from "./data.js";
import { slug } from "./intern.js";
import type { Lead } from "./types";
import { CATEGORY_LABELS } from "./ui";

type Props = { defaults: Pick<Lead, "state" | "district" | "category" | "area">; intern: string; onAdd: (lead: Lead) => void; onClose: () => void };

/** Intern: a business they found that is not in the list. The admin reviews it before it is added. */
export default function NewLeadDialog({ defaults, intern, onAdd, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [f, setF] = useState({ name: "", phone: "", address: "", area: defaults.area, category: defaults.category, website: "" });
  useEffect(() => { ref.current?.showModal(); }, []);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = () => {
    const digits = f.phone.replace(/\D/g, "").slice(-10);
    onAdd({
      id: `new-${slug(f.name)}-${Date.now().toString(36)}`, name: f.name.trim(), category: f.category, type: "",
      state: defaults.state, district: defaults.district, area: f.area.trim(), address: f.address.trim(),
      phone: f.phone.trim(), mobile: /^[6-9]\d{9}$/.test(digits) ? digits : "", website: f.website.trim(),
      websiteStatus: siteStatus(f.website), rating: null, reviews: null, sourceUrl: "", collectedAt: new Date().toISOString(),
    });
    ref.current?.close();
  };

  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-labelledby="new-title"
      onClick={(e) => e.target === ref.current && ref.current.close()}>
      <form className="grid gap-3 p-5" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <h2 id="new-title" className="text-lg font-semibold">Add a business</h2>
        <p className="text-sm text-muted">Found by {intern}. The admin checks it before it joins the data.</p>
        <label className="grid gap-1 text-sm font-medium">Business name
          <input className="control" required value={f.name} onChange={set("name")} autoComplete="off" />
        </label>
        <label className="grid gap-1 text-sm font-medium">Phone
          <input className="control" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="off" />
        </label>
        <label className="grid gap-1 text-sm font-medium">Address
          <input className="control" value={f.address} onChange={set("address")} autoComplete="off" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm font-medium">Area
            <input className="control" value={f.area} onChange={set("area")} autoComplete="off" />
          </label>
          <label className="grid gap-1 text-sm font-medium">Category
            <select className="control" value={f.category} onChange={set("category")}>
              {Object.entries(CATEGORY_LABELS).filter(([k]) => k !== "medical" && k !== "optical").map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        </div>
        <label className="grid gap-1 text-sm font-medium">Website, if any
          <input className="control" inputMode="url" value={f.website} onChange={set("website")} autoComplete="off" />
        </label>
        <div className="flex gap-2">
          <button className="btn-primary" type="submit" disabled={!f.name.trim()}>Add business</button>
          <button className="btn" type="button" onClick={() => ref.current?.close()}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
}
