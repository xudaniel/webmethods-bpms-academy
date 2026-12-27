// Lightweight DMN-style decision table. Hit policy FIRST or COLLECT.
import { evaluateBool } from "./expr.js";
import { clone } from "./util.js";

export function evaluateDecision(table, pipeline) {
  const spec = table || {};
  const policy = String(spec.hitPolicy || "FIRST").toUpperCase();
  const rules = spec.rules || [];
  const hits = [];
  for (const rule of rules) {
    const inputs = rule.when || rule.inputs || [];
    const ok = inputs.every((cond) => cond == null || cond === "" || cond === "-" || evaluateBool(cond, { pipeline }));
    if (!ok) continue;
    const then = clone(rule.then || rule.outputs || {});
    if (policy === "FIRST") return { hit: true, policy, result: then, hits: [then] };
    hits.push(then);
  }
  if (policy === "COLLECT") return { hit: hits.length > 0, policy, result: hits, hits };
  return { hit: false, policy, result: spec.default ? clone(spec.default) : null, hits: [] };
}
