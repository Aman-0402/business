// Finds leads that look like the same business listed twice.

const digits = (text) => String(text ?? "").replace(/\D/g, "").slice(-10);
const nameKey = (text) =>
  String(text ?? "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").replace(/\b(the|pvt|ltd|private|limited)\b/g, " ").replace(/\s+/g, " ").trim();

/**
 * Groups of two or more leads that share a phone number.
 * same: same name, number, district and area, so very likely one business listed twice.
 * chain: same name and number in different areas or districts, branches sharing one number. Not duplicates.
 * shared: different names on one number (a group of firms), so check by eye.
 * Leads without a ten digit number are left out.
 */
export function findDuplicates(rows) {
  const byPhone = new Map();
  for (const row of rows) {
    const key = digits(row.mobile || row.phone);
    if (key.length < 10) continue;
    (byPhone.get(key) ?? byPhone.set(key, []).get(key)).push(row);
  }
  const groups = [];
  for (const [phone, members] of byPhone) {
    if (members.length < 2) continue;
    const names = new Set(members.map((m) => nameKey(m.name)));
    const places = new Set(members.map((m) => `${m.district}|${m.area}`));
    const kind = names.size > 1 ? "shared" : places.size > 1 ? "chain" : "same";
    groups.push({ phone, kind, rows: members });
  }
  const order = { same: 0, shared: 1, chain: 2 };
  return groups.sort((a, b) => order[a.kind] - order[b.kind] || b.rows.length - a.rows.length);
}
