// Shared helpers for the isomorphic Process Engine. No DOM, no Node-only imports.
export const clone = (value) => JSON.parse(JSON.stringify(value == null ? null : value));

export function uid(seq, prefix) {
  seq.n = (seq.n || 0) + 1;
  return `${prefix || "id"}-${seq.n}`;
}

export function isPlainObject(value) {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

const FORBIDDEN = { __proto__: 1, prototype: 1, constructor: 1 };

export function safeGet(root, path) {
  if (path == null || path === "") return root;
  const parts = String(path).split(".");
  let cur = root;
  for (const part of parts) {
    if (FORBIDDEN[part]) return undefined;
    if (cur == null) return undefined;
    cur = cur[part];
  }
  return cur;
}

export function safeSet(root, path, value) {
  const parts = String(path).split(".").filter(Boolean);
  if (!parts.length) return root;
  let cur = root;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (FORBIDDEN[part]) throw new Error("unsafe path");
    if (!isPlainObject(cur[part])) cur[part] = {};
    cur = cur[part];
  }
  const last = parts[parts.length - 1];
  if (FORBIDDEN[last]) throw new Error("unsafe path");
  cur[last] = value;
  return root;
}

export function applyMap(map, source, target) {
  const out = target || {};
  if (!map) return out;
  Object.keys(map).forEach((to) => {
    const from = map[to];
    const value = typeof from === "string" ? safeGet(source, from) : from;
    if (to.indexOf(".") >= 0) safeSet(out, to, clone(value));
    else if (!FORBIDDEN[to]) out[to] = clone(value);
  });
  return out;
}

export function bilingual(en, zh) {
  return { en, zh: zh || en };
}
