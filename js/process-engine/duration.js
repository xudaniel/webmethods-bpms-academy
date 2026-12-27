// ISO-8601 durations and a small cron subset. Pure JS, isomorphic.

export function parseDuration(input) {
  if (input == null || input === "") return 0;
  if (typeof input === "number") return input;
  const s = String(input).trim();
  if (/^\d+$/.test(s)) return Number(s);
  const m = s.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);
  if (!m) throw new Error("bad ISO-8601 duration: " + s);
  const days = Number(m[1] || 0);
  const hours = Number(m[2] || 0);
  const mins = Number(m[3] || 0);
  const secs = Number(m[4] || 0);
  return (((days * 24 + hours) * 60 + mins) * 60 + secs) * 1000;
}

function parseField(field, min, max) {
  if (field === "*") return null;
  if (field.indexOf(",") >= 0) return field.split(",").map((p) => parseField(p, min, max)).flat();
  if (field.indexOf("/") >= 0) {
    const [base, step] = field.split("/");
    const start = base === "*" ? min : Number(base);
    const out = [];
    for (let n = start; n <= max; n += Number(step)) out.push(n);
    return out;
  }
  if (field.indexOf("-") >= 0) {
    const [a, b] = field.split("-").map(Number);
    const out = [];
    for (let n = a; n <= b; n++) out.push(n);
    return out;
  }
  const n = Number(field);
  if (n < min || n > max) throw new Error("cron field out of range");
  return [n];
}

export function parseCron(expr) {
  const parts = String(expr).trim().split(/\s+/);
  if (parts.length !== 5) throw new Error("cron needs 5 fields");
  return {
    minute: parseField(parts[0], 0, 59),
    hour: parseField(parts[1], 0, 23),
    day: parseField(parts[2], 1, 31),
    month: parseField(parts[3], 1, 12),
    dow: parseField(parts[4], 0, 6)
  };
}

function matches(list, value) {
  return !list || list.indexOf(value) >= 0;
}

export function nextCron(expr, fromMs) {
  const spec = parseCron(expr);
  let t = Math.floor(fromMs / 60000) * 60000 + 60000;
  for (let i = 0; i < 366 * 24 * 60; i++) {
    const d = new Date(t);
    if (
      matches(spec.minute, d.getUTCMinutes()) &&
      matches(spec.hour, d.getUTCHours()) &&
      matches(spec.day, d.getUTCDate()) &&
      matches(spec.month, d.getUTCMonth() + 1) &&
      matches(spec.dow, d.getUTCDay())
    ) return t;
    t += 60000;
  }
  throw new Error("no cron fire time in range");
}

export function resolveDue(spec, now) {
  if (!spec) return now;
  if (spec.cron) return nextCron(spec.cron, now);
  const dur = spec.duration || spec.timeDuration || spec;
  return now + parseDuration(dur);
}
