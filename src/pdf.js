// PDF export: the browser's own print window, set to "Save as PDF". It draws every language
// correctly and needs no library. Nothing is uploaded.
import { BRAND, LOGO_URI } from "./brand.js";

/** Just the site name, so a long address does not stretch the row. */
const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return String(url ?? "");
  }
};

// Name, then the share of the page each column gets. Notes take the rest.
const WIDTHS = [20, 13, 12, 10, 12, 5, 8, 8, 10];
const COLUMNS = [
  ["Name", (r) => r.name], ["Type", (r) => r.type], ["Area", (r) => [r.area, r.district].filter(Boolean).join(", ")],
  ["Phone", (r) => r.phone], ["Website", (r) => ({ none: "None", social: "Social page", website: host(r.website) })[r.websiteStatus] ?? ""],
  ["Rating", (r) => (r.rating ? r.rating.toFixed(1) : "")], ["Status", (r) => r.status],
  ["Follow up", (r) => r.followUp], ["Notes", (r) => r.notes],
];

const escape = (text) => String(text ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The page that gets printed: a landscape A4 table with a repeating header. */
export function leadsHtml(rows, title, day = new Date().toLocaleDateString("en-IN")) {
  const head = COLUMNS.map(([label]) => `<th>${escape(label)}</th>`).join("");
  const body = rows.map((r, i) =>
    `<tr><td class="n">${i + 1}</td>${COLUMNS.map(([, get]) => `<td>${escape(get(r))}</td>`).join("")}</tr>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escape(title)}</title><style>
@page { size: A4 landscape; margin: 10mm; }
body { font: 9px/1.35 system-ui, "Segoe UI", sans-serif; color: #111; margin: 0; }
h1 { font-size: 15px; margin: 0 0 2px; } p { margin: 0 0 8px; color: #555; }
table { border-collapse: collapse; width: 100%; table-layout: fixed; }
th, td { border-bottom: 1px solid #ccc; padding: 3px 4px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
th { background: #eee; font-weight: 600; } thead { display: table-header-group; } tfoot { display: table-footer-group; } tr { break-inside: avoid; }
.brand { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 2px solid #111; }
.brand img { height: 26px; } .brand a, tfoot td { color: #555; text-decoration: none; }
tfoot td { border: 0; padding-top: 6px; font-size: 8px; text-align: center; }
.mark { position: fixed; left: 50%; top: 50%; width: 70%; transform: translate(-50%, -50%) rotate(-20deg); opacity: .07; pointer-events: none; }
td.n, th:first-child { width: 22px; color: #777; }
</style></head><body><img class="mark" alt="" src="${LOGO_URI}"><div class="brand"><img alt="${escape(BRAND.name)}" src="${LOGO_URI}"><a href="${BRAND.site}">${BRAND.host}</a></div><h1>${escape(title)}</h1><p>${rows.length} leads, ${escape(day)}</p>
<table><colgroup><col style="width:2%">${WIDTHS.map((w) => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr><th>#</th>${head}</tr></thead><tbody>${body}</tbody><tfoot><tr><td colspan="${COLUMNS.length + 1}">${escape(BRAND.name)} &middot; ${BRAND.host}</td></tr></tfoot></table></body></html>`;
}

/** Opens the print window for these leads. The person picks "Save as PDF". */
export function printLeads(rows, title) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.srcdoc = leadsHtml(rows, title);
  frame.onload = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    // Print is asynchronous on some browsers, so give it time before the page is removed.
    setTimeout(() => frame.remove(), 120_000);
  };
  document.body.append(frame);
}
