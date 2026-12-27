// OpenTelemetry OTLP JSON traces from teaching Process Engine audit logs. Not IBM software.

function hex(n, width) {
  let s = Math.abs(Number(n) || 0).toString(16);
  while (s.length < width) s = "0" + s;
  return s.slice(-width);
}

function traceIdOf(instanceId) {
  const seed = String(instanceId || "none");
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0;
  return hex(h, 8) + hex(h * 17, 8) + hex(h * 31, 8) + hex(h * 13, 8);
}

function spanIdOf(instanceId, i) {
  return hex((i + 1) * 2654435761 + String(instanceId || "").length, 16);
}

function attr(key, value) {
  if (typeof value === "number") return { key, value: { intValue: String(Math.round(value)) } };
  if (typeof value === "boolean") return { key, value: { boolValue: value } };
  return { key, value: { stringValue: String(value == null ? "" : value) } };
}

function statusOf(op) {
  if (op === "Error") return { code: 2, message: "ERROR" };
  return { code: 1 };
}

export function auditToOtlp(instanceId, audit, resource) {
  const events = Array.isArray(audit) ? audit : [];
  const tid = traceIdOf(instanceId);
  const spans = events.map((event, i) => {
    const start = Number(event.at) || Date.now();
    const end = start + 1;
    return {
      traceId: tid,
      spanId: spanIdOf(instanceId, i),
      parentSpanId: i === 0 ? "" : spanIdOf(instanceId, i - 1),
      name: event.op || "step",
      kind: 1,
      startTimeUnixNano: String(start) + "000000",
      endTimeUnixNano: String(end) + "000000",
      attributes: [
        attr("bpms.instance.id", instanceId),
        attr("bpms.node.id", event.nodeId || ""),
        attr("bpms.op", event.op || ""),
        attr("bpms.token.id", event.tokenId || "")
      ],
      status: statusOf(event.op)
    };
  });
  return {
    resourceSpans: [
      {
        resource: {
          attributes: [
            attr("service.name", (resource && resource.service) || "academy-bpms-teaching"),
            attr("service.version", (resource && resource.version) || "4.2.0")
          ]
        },
        scopeSpans: [
          {
            scope: { name: "js/process-engine", version: "4.2.0" },
            spans
          }
        ]
      }
    ]
  };
}

export function recentOtlp(instances, auditsById) {
  const list = instances || [];
  const resourceSpans = [];
  list.forEach((inst) => {
    const doc = auditToOtlp(inst.id, (auditsById && auditsById[inst.id]) || []);
    resourceSpans.push(doc.resourceSpans[0]);
  });
  return { resourceSpans };
}
