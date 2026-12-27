// Isomorphic Agent Step adapter. Offline teaching simulator by default. Not IBM software.
import { clone } from "./util.js";

export const DEFAULT_BUDGET = { maxTokens: 1200, maxCostUsd: 0.05, timeoutMs: 2500, retries: 1 };

const SCHEMAS = {
  claims: { required: ["recommendation", "confidence", "amount", "flags"] },
  aml: { required: ["riskScore", "confidence", "pep", "sanctions", "summary"] },
  credit: { required: ["dscr", "confidence", "limitOk", "ratios"] }
};

function nowMs() {
  return Date.now();
}

function hashSeed(text) {
  let h = 2166136261;
  const s = String(text || "");
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function unit(seed) {
  return ((seed % 1000) / 1000);
}

export function validateSchema(kind, output) {
  const spec = SCHEMAS[kind] || { required: [] };
  const missing = spec.required.filter((k) => output == null || output[k] === undefined);
  return { ok: missing.length === 0, missing };
}

function simulateClaims(input, scenario) {
  const amount = Number(input.amount || 0);
  const confidence = scenario === "lowConfidence" ? 0.41 : 0.92;
  const flags = scenario === "policyBreach" ? ["policy-exclusion"] : [];
  return {
    recommendation: amount > 5000 || confidence < 0.7 ? "escalate" : "settle",
    confidence,
    amount,
    flags,
    rationale: "Teaching simulator: low-value clear claims settle; high-value or low-confidence claims escalate."
  };
}

function simulateAml(input, scenario) {
  const pep = !!input.pep || scenario === "policyBreach";
  const sanctions = !!input.sanctions;
  const riskScore = pep || sanctions ? 0.91 : Number(input.riskScore || 0.22);
  return {
    riskScore,
    confidence: scenario === "lowConfidence" ? 0.38 : 0.88,
    pep,
    sanctions,
    summary: "Evidence pack assembled from KYC file, counterparties and watch-list hits.",
    flags: pep || sanctions ? ["enhanced-due-diligence"] : []
  };
}

function simulateCredit(input, scenario) {
  const dscr = scenario === "policyBreach" ? 0.82 : Number(input.dscr || 1.45);
  return {
    dscr,
    confidence: scenario === "lowConfidence" ? 0.44 : 0.9,
    limitOk: dscr >= 1.2 && Number(input.amount || 0) <= Number(input.limit || 250000),
    ratios: { dscr, leverage: Number(input.leverage || 2.1), current: Number(input.current || 1.3) },
    flags: dscr < 1.2 ? ["coverage-shortfall"] : []
  };
}

function simulateOutput(kind, input, scenario) {
  if (kind === "aml") return simulateAml(input, scenario);
  if (kind === "credit") return simulateCredit(input, scenario);
  return simulateClaims(input, scenario);
}

function toolTrace(kind, scenario) {
  const tools = {
    claims: ["lookupPolicy", "scoreClaim"],
    aml: ["fetchKyc", "screenWatchlist"],
    credit: ["extractRatios", "checkPolicyLimit"]
  };
  const calls = (tools[kind] || tools.claims).map((name, i) => ({
    name, ok: true, ms: 12 + i * 7, args: { teaching: true }
  }));
  if (scenario === "hallucinatedTool") {
    calls.push({ name: "wireFundsNow", ok: false, ms: 4, args: {}, error: "tool is not on the allow-list" });
  }
  return calls;
}

export function createCircuit(options) {
  const opt = options || {};
  return {
    failures: 0,
    openUntil: 0,
    threshold: opt.threshold || 3,
    coolMs: opt.coolMs || 5000
  };
}

export function circuitOpen(circuit, now) {
  return circuit && circuit.openUntil > (now || nowMs());
}

function recordFailure(circuit, now) {
  if (!circuit) return;
  circuit.failures += 1;
  if (circuit.failures >= circuit.threshold) circuit.openUntil = (now || nowMs()) + circuit.coolMs;
}

function recordSuccess(circuit) {
  if (!circuit) return;
  circuit.failures = 0;
  circuit.openUntil = 0;
}

function costOf(tokens) {
  return Math.round(tokens * 0.000002 * 10000) / 10000;
}

async function withTimeout(promise, ms) {
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error("agent timeout"), { code: "TIMEOUT" })), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callByo(endpoint, payload, timeoutMs) {
  const fetchImpl = endpoint.fetch || (typeof fetch === "function" ? fetch : null);
  if (!fetchImpl) throw Object.assign(new Error("fetch is not available"), { code: "NO_FETCH" });
  const headers = { "Content-Type": "application/json" };
  if (endpoint.apiKey) headers.Authorization = "Bearer " + endpoint.apiKey;
  const res = await withTimeout(fetchImpl(endpoint.url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: endpoint.model || "gpt-4o-mini",
      messages: payload.messages,
      temperature: 0
    })
  }), timeoutMs);
  const json = await res.json();
  const text = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
  return { raw: json, parsed: typeof text === "string" ? JSON.parse(text) : json };
}

function promptSummary(kind, input) {
  return "Teaching agent for " + kind + " with keys " + Object.keys(input || {}).join(",");
}

function guardTools(trace) {
  const bad = (trace || []).find((t) => t.ok === false);
  if (bad) throw Object.assign(new Error("hallucinated or blocked tool: " + bad.name), { code: "TOOL_BLOCKED" });
}

async function once(request, budget) {
  const started = nowMs();
  const kind = request.kind || "claims";
  const scenario = request.scenario || "ok";
  if (scenario === "timeout") {
    await withTimeout(new Promise(() => {}), Math.min(40, budget.timeoutMs));
  }
  let parsed;
  let raw;
  let mode = "offline";
  if (request.endpoint && request.endpoint.url) {
    mode = "byo";
    const got = await callByo(request.endpoint, {
      messages: [
        { role: "system", content: "Return JSON only for a teaching BPMS agent step." },
        { role: "user", content: JSON.stringify({ kind, input: request.input || {} }) }
      ]
    }, budget.timeoutMs);
    parsed = got.parsed;
    raw = got.raw;
  } else {
    parsed = simulateOutput(kind, request.input || {}, scenario);
    raw = { simulator: true, kind, scenario, output: parsed };
  }
  const tools = toolTrace(kind, scenario);
  guardTools(tools);
  const schema = validateSchema(kind, parsed);
  if (!schema.ok) throw Object.assign(new Error("schema missing " + schema.missing.join(",")), { code: "SCHEMA" });
  const tokens = 180 + (hashSeed(JSON.stringify(parsed)) % 90);
  const cost = costOf(tokens);
  if (tokens > budget.maxTokens) throw Object.assign(new Error("token budget exceeded"), { code: "BUDGET" });
  if (cost > budget.maxCostUsd) throw Object.assign(new Error("cost budget exceeded"), { code: "BUDGET" });
  const latencyMs = Math.max(1, nowMs() - started);
  return { parsed, raw, tools, tokens, cost, latencyMs, mode, schema };
}

export async function runAgentStep(request, state) {
  const req = request || {};
  const budget = Object.assign({}, DEFAULT_BUDGET, req.budget || {});
  const circuit = (state && state.circuit) || createCircuit();
  const audit = [];
  if (circuitOpen(circuit)) {
    const rec = failRecord(req, budget, "CIRCUIT_OPEN", "circuit breaker is open", audit);
    return rec;
  }
  let lastError = null;
  const attempts = Math.max(1, (budget.retries || 0) + 1);
  for (let i = 0; i < attempts; i++) {
    try {
      const got = await once(req, budget);
      recordSuccess(circuit);
      const record = {
        ok: true,
        mode: got.mode,
        kind: req.kind || "claims",
        promptSummary: promptSummary(req.kind || "claims", req.input),
        toolCalls: got.tools,
        raw: clone(got.raw),
        parsed: clone(got.parsed),
        confidence: Number(got.parsed.confidence || 0),
        costUsd: got.cost,
        tokens: got.tokens,
        latencyMs: got.latencyMs,
        schema: got.schema,
        attempt: i + 1,
        immutable: true
      };
      audit.push(record);
      return { ok: true, output: record.parsed, audit: record, circuit };
    } catch (err) {
      lastError = err;
      recordFailure(circuit);
      audit.push({ attempt: i + 1, error: err.message, code: err.code || "ERROR" });
    }
  }
  return failRecord(req, budget, (lastError && lastError.code) || "ERROR", lastError && lastError.message, audit, circuit);
}

function failRecord(req, budget, code, message, audit, circuit) {
  return {
    ok: false,
    code,
    error: message,
    kind: req.kind || "claims",
    promptSummary: promptSummary(req.kind || "claims", req.input),
    budget,
    audit: {
      ok: false,
      code,
      error: message,
      promptSummary: promptSummary(req.kind || "claims", req.input),
      attempts: audit,
      immutable: true
    },
    circuit
  };
}

export function memoryEndpoint(fields) {
  const src = fields || {};
  return {
    url: src.url || "",
    model: src.model || "",
    apiKey: src.apiKey || "",
    persisted: false
  };
}
