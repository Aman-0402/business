// The company that sends the leads: shown on every export.
import { LOGO_SVG } from "./logo.js";

export const BRAND = { name: "ARX Infotech", site: "https://arxinfotech.in/", host: "arxinfotech.in", ratio: 4336 / 806 };

/** The logo as an image address, usable in an <img> or on a canvas. */
export const LOGO_URI = `data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}`;

/** The logo as PNG bytes, for Excel (which cannot draw SVG). Browser only. */
export async function logoPng(width = 860) {
  const image = new Image();
  image.src = LOGO_URI;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round(width / BRAND.ratio);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
  return new Uint8Array(await blob.arrayBuffer());
}
