// Builds an .xlsx file in the browser: a zip of a few XML files. No server, nothing uploaded.
import { zipSync, strToU8 } from "fflate";
import { COLUMNS, exportValue } from "./data.js";

const LABELS = {
  name: "Name", category: "Category", type: "Type", state: "State", district: "District", area: "Area",
  address: "Address", phone: "Phone", mobile: "Mobile", website: "Website", websiteStatus: "Website status",
  rating: "Rating", reviewCount: "Google reviews", status: "Status", starred: "Starred", attempts: "Tries",
  followUp: "Follow up", notes: "Notes",
};
const WIDTHS = { name: 34, address: 44, notes: 32, website: 30, type: 22, category: 16 };
const NUMERIC = new Set(["rating", "reviewCount", "attempts"]);

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const escape = (text) => String(text)
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "") // not allowed in XML
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** 0 is A, 25 is Z, 26 is AA. */
export function columnName(index) {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}

function cell(ref, value, column, style = "") {
  const s = style ? ` s="${style}"` : "";
  if (NUMERIC.has(column) && value !== "" && /^-?\d+(\.\d+)?$/.test(String(value))) return `<c r="${ref}"${s}><v>${value}</v></c>`;
  if (value === "" || value == null) return "";
  // Text only, so a lead name starting with = is never run as a formula.
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${escape(value)}</t></is></c>`;
}

const EMU = 9525; // one pixel
const LOGO_WIDTH = 230;

/**
 * @param rows dashboard rows.
 * @param brand name, site and ratio of the company. With it the sheet opens with a logo and website block.
 * @param logo the logo as PNG bytes (needs brand). Returns the file as bytes.
 */
export function toXlsx(rows, brand, logo) {
  const last = columnName(COLUMNS.length - 1);
  const top = brand ? 3 : 0; // rows above the header: logo, website, blank
  const hr = top + 1; // header row
  const logoHeight = brand ? Math.round(LOGO_WIDTH / brand.ratio) : 0;
  const intro = brand
    ? `<row r="1" ht="${logoHeight * 0.75 + 8}" customHeight="1"/>`
      + `<row r="2">${cell("A2", brand.site, "", "2")}</row>`
    : "";
  const header = COLUMNS.map((c, i) => cell(`${columnName(i)}${hr}`, LABELS[c] ?? c, "", "1")).join("");
  const body = rows.map((row, r) =>
    `<row r="${r + hr + 1}">${COLUMNS.map((c, i) => cell(`${columnName(i)}${r + hr + 1}`, exportValue(row, c), c)).join("")}</row>`).join("");
  const cols = COLUMNS.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${WIDTHS[c] ?? 14}" customWidth="1"/>`).join("");

  const sheet = `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
    + `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${hr}" topLeftCell="A${hr + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    + `<cols>${cols}</cols><sheetData>${intro}<row r="${hr}">${header}</row>${body}</sheetData>`
    + `<autoFilter ref="A${hr}:${last}${rows.length + hr}"/>`
    + (brand ? `<hyperlinks><hyperlink ref="A2" r:id="rId1"/></hyperlinks>` : "")
    + (brand && logo ? `<drawing r:id="rId2"/>` : "")
    + `</worksheet>`;

  const files = {
    "[Content_Types].xml": `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">`
      + `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>`
      + `<Default Extension="xml" ContentType="application/xml"/>`
      + `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>`
      + `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
      + `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels": `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
      + `<sheets><sheet name="Leads" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>`
      + `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `${XML}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
      + `<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><u/><sz val="11"/><color rgb="FF0563C1"/><name val="Calibri"/></font></fonts>`
      + `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>`
      + `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>`
      + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
      + `<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>`
      + `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    "xl/worksheets/sheet1.xml": sheet,
  };
  if (brand) {
    files["xl/worksheets/_rels/sheet1.xml.rels"] = `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escape(brand.site)}" TargetMode="External"/>`
      + (logo ? `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>` : "")
      + `</Relationships>`;
  }
  if (brand && logo) {
    files["xl/drawings/drawing1.xml"] = `${XML}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">`
      + `<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>${4 * EMU}</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>${4 * EMU}</xdr:rowOff></xdr:from>`
      + `<xdr:ext cx="${LOGO_WIDTH * EMU}" cy="${logoHeight * EMU}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="${escape(brand.name)}" descr="${escape(brand.name)}"/><xdr:cNvPicPr/></xdr:nvPicPr>`
      + `<xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>`
      + `<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${LOGO_WIDTH * EMU}" cy="${logoHeight * EMU}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`;
    files["xl/drawings/_rels/drawing1.xml.rels"] = `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.png"/></Relationships>`;
    files["xl/media/logo.png"] = logo;
    files["[Content_Types].xml"] = files["[Content_Types].xml"].replace("</Types>",
      `<Default Extension="png" ContentType="image/png"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>`);
  }
  return zipSync(Object.fromEntries(Object.entries(files).map(([name, data]) => [name, typeof data === "string" ? strToU8(data) : data])));
}
