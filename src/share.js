// The phone's share sheet (WhatsApp, email, Drive...), when the browser has one. Nothing is uploaded by this app.

export const canShareFiles = () => {
  try {
    return typeof navigator.share === "function" && typeof navigator.canShare === "function"
      && navigator.canShare({ files: [new File(["x"], "x.txt", { type: "text/plain" })] });
  } catch {
    return false;
  }
};

/** @returns "shared", "cancelled" or "unsupported" (then the caller downloads the file instead). */
export async function shareFile(name, data, type, text = "") {
  const file = new File([data], name, { type });
  try {
    if (!navigator.canShare?.({ files: [file] })) return "unsupported";
    await navigator.share({ files: [file], title: name, text });
    return "shared";
  } catch (e) {
    return e && e.name === "AbortError" ? "cancelled" : "unsupported";
  }
}
