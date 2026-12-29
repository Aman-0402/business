import assert from "node:assert/strict";
import { test } from "node:test";
import { leadsHtml } from "../src/pdf.js";

test("pdf page lists every lead and escapes markup", () => {
  const rows = [
    { name: "A <b>&</b> Co", type: "Shop", area: "Sector 4", district: "Bokaro", phone: "1", websiteStatus: "none", rating: 4.25, status: "new", followUp: "", notes: "" },
    { name: "B", type: "", area: "", district: "", phone: "", websiteStatus: "website", website: "https://b.example", rating: null, status: "won", followUp: "2026-12-30", notes: "call" },
  ];
  const html = leadsHtml(rows, "Leads: Bokaro", "29/12/2026");
  assert.equal((html.match(/<tr>/g) ?? []).length, 4); // header + 2 rows + footer
  assert.match(html, /A &lt;b&gt;&amp;&lt;\/b&gt; Co/);
  assert.ok(!html.includes("<b>"));
  assert.match(html, /2 leads, 29\/12\/2026/);
  assert.match(html, />b\.example</); // the site name, not the whole address
  assert.match(html, /4\.3|4\.2/); // rating shown to one decimal
});

test("pdf page carries the logo, the website, and a faint logo mark behind the table", () => {
  const html = leadsHtml([], "T", "1/1/2026");
  assert.match(html, /arxinfotech\.in/);
  assert.equal((html.match(/data:image\/svg\+xml/g) ?? []).length, 2); // header logo and watermark
  assert.match(html, /class="mark"/);
  assert.match(html, /<tfoot>/);
});
