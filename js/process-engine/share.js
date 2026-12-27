// Compact shareable process links. Base64url + size guard. Teaching simulation, not IBM software.
const MAX_BYTES = 6000;

function toBase64Url(text) {
  const bytes = typeof Buffer !== "undefined"
    ? Buffer.from(text, "utf8")
    : new TextEncoder().encode(text);
  let bin = "";
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  const b64 = typeof btoa === "function" ? btoa(bin) : Buffer.from(text, "utf8").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(text) {
  const pad = text.length % 4 === 0 ? "" : "=".repeat(4 - (text.length % 4));
  const b64 = String(text || "").replace(/-/g, "+").replace(/_/g, "/") + pad;
  if (typeof atob === "function") {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(b64, "base64").toString("utf8");
}

export function encodeModel(model) {
  const json = JSON.stringify(model || {});
  if (json.length > MAX_BYTES) {
    const err = new Error("model is too large to share (" + json.length + " bytes)");
    err.code = "SHARE_TOO_LARGE";
    throw err;
  }
  return toBase64Url(json);
}

export function decodeModel(encoded) {
  if (!encoded) return null;
  const json = fromBase64Url(encoded);
  return JSON.parse(json);
}

export function hashFor(model) {
  return "#model=" + encodeModel(model);
}

export function readShareHash(hash) {
  const raw = String(hash || "");
  const m = raw.match(/[#&]model=([^&]+)/);
  if (!m) return null;
  return decodeModel(decodeURIComponent(m[1]));
}

export function shareUrl(base, model) {
  const root = String(base || "").split("#")[0];
  return root + hashFor(model);
}

export { MAX_BYTES };
