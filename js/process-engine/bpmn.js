// Pure-JS BPMN 2.0 XML import/export. No DOMParser, works in browser and Node.
import { clone } from "./util.js";
import { NODE } from "./ir.js";

function decode(text) {
  return String(text || "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}
function encode(text) {
  return String(text == null ? "" : text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function parseXml(xml) {
  const src = String(xml).replace(/<\?xml[\s\S]*?\?>/, "").replace(/<!--[\s\S]*?-->/g, "");
  const re = /<\/?([A-Za-z0-9:_-]+)([^>]*)>|([^<]+)/g;
  const stack = [{ name: "#doc", attrs: {}, children: [], text: "" }];
  let m;
  while ((m = re.exec(src))) {
    if (m[3] != null) {
      stack[stack.length - 1].text += m[3];
      continue;
    }
    const name = m[1];
    const raw = m[2] || "";
    const closing = src[m.index + 1] === "/";
    const self = /\/\s*$/.test(raw);
    if (closing) {
      const node = stack.pop();
      if (!node || node.name !== name) throw new Error("mismatched XML tag " + name);
      continue;
    }
    const attrs = {};
    raw.replace(/([A-Za-z0-9:_-]+)\s*=\s*("([^"]*)"|'([^']*)')/g, (_, k, __, a, b) => {
      attrs[k] = decode(a != null ? a : b);
      return "";
    });
    const node = { name, local: name.replace(/^.*:/, ""), attrs, children: [], text: "" };
    stack[stack.length - 1].children.push(node);
    if (!self) stack.push(node);
  }
  return stack[0];
}

function kids(node, local) {
  return (node.children || []).filter((c) => c.local === local);
}
function first(node, local) {
  return kids(node, local)[0] || null;
}
function textOf(node) {
  if (!node) return "";
  return decode((node.text || "").trim() || (node.children[0] && textOf(node)) || "");
}

const TYPE = {
  startEvent: NODE.START,
  endEvent: NODE.END,
  serviceTask: NODE.SERVICE,
  userTask: NODE.USER,
  scriptTask: NODE.SCRIPT,
  businessRuleTask: NODE.RULE,
  subProcess: NODE.SUB,
  callActivity: NODE.CALL,
  exclusiveGateway: NODE.XOR,
  parallelGateway: NODE.AND,
  inclusiveGateway: NODE.OR,
  eventBasedGateway: NODE.EVENT,
  intermediateCatchEvent: NODE.CATCH,
  intermediateThrowEvent: NODE.THROW,
  task: NODE.SERVICE
};

function readEventKind(node) {
  if (first(node, "timerEventDefinition")) {
    const timer = first(node, "timerEventDefinition");
    return {
      event: "timer",
      duration: textOf(first(timer, "timeDuration")) || textOf(first(timer, "timeCycle")) || "PT0S",
      cron: textOf(first(timer, "timeCycle")).indexOf(" ") >= 0 ? textOf(first(timer, "timeCycle")) : null
    };
  }
  if (first(node, "messageEventDefinition")) {
    const msg = first(node, "messageEventDefinition");
    return { event: "message", message: msg.attrs.messageRef || node.attrs.messageRef || "Message" };
  }
  if (first(node, "errorEventDefinition")) {
    const err = first(node, "errorEventDefinition");
    return { event: "error", errorCode: err.attrs.errorRef || "Error" };
  }
  return {};
}

function readNode(node) {
  const type = TYPE[node.local] || (node.local === "boundaryEvent" ? (readEventKind(node).event || "timer") : null);
  if (!type) return null;
  const ir = {
    id: node.attrs.id,
    type,
    name: node.attrs.name || node.attrs.id
  };
  if (type === NODE.SERVICE) ir.service = node.attrs["camunda:class"] || node.attrs.service || node.attrs.implementation || node.attrs.name || "echo";
  if (type === NODE.USER) {
    ir.role = node.attrs["camunda:candidateGroups"] || node.attrs.role || "Managers";
    ir.sla = node.attrs.sla || "PT24H";
  }
  if (type === NODE.CALL) ir.calledElement = node.attrs.calledElement;
  if (type === NODE.XOR) ir.default = node.attrs.default;
  if (type === NODE.CATCH || node.local === "boundaryEvent") Object.assign(ir, readEventKind(node));
  if (node.local === "boundaryEvent") {
    ir.attachedTo = node.attrs.attachedToRef;
    ir.interrupting = node.attrs.cancelActivity !== "false";
    ir.type = ir.event || "timer";
  }
  const cond = first(node, "conditionExpression");
  if (cond) ir._condition = textOf(cond);
  return ir;
}

function walkProcess(proc, into) {
  (proc.children || []).forEach((child) => {
    if (child.local === "sequenceFlow") {
      into.flows.push({
        id: child.attrs.id,
        from: child.attrs.sourceRef,
        to: child.attrs.targetRef,
        condition: textOf(first(child, "conditionExpression")) || undefined,
        default: false
      });
      return;
    }
    if (child.local === "boundaryEvent") {
      const b = readNode(child);
      if (b) into.boundaryEvents.push(b);
      return;
    }
    if (child.local === "subProcess") {
      const inner = { id: child.attrs.id, nodes: [], flows: [], boundaryEvents: [] };
      walkProcess(child, inner);
      into.nodes.push({ id: child.attrs.id, type: NODE.SUB, subProcessId: child.attrs.id, name: child.attrs.name || child.attrs.id });
      inner.nodes.forEach((n) => { n.scope = child.attrs.id; });
      into.subProcesses.push(inner);
      return;
    }
    const n = readNode(child);
    if (n) into.nodes.push(n);
  });
}

export function parseBpmn(xml) {
  const doc = parseXml(xml);
  const defs = doc.children.find((c) => c.local === "definitions") || doc;
  const proc = (defs.children || []).find((c) => c.local === "process");
  if (!proc) throw new Error("BPMN XML has no process");
  const ir = {
    id: proc.attrs.id || "Process",
    name: proc.attrs.name || proc.attrs.id,
    nodes: [],
    flows: [],
    boundaryEvents: [],
    subProcesses: []
  };
  walkProcess(proc, ir);
  ir.flows.forEach((f) => {
    const gw = ir.nodes.find((n) => n.id === f.from && n.default === f.id);
    if (gw) f.default = true;
  });
  ir.boundaryEvents.forEach((b) => {
    const flow = ir.flows.find((f) => f.from === b.id);
    if (flow) b.to = flow.to;
  });
  return ir;
}

function flowXml(f) {
  const cond = f.condition ? `<bpmn:conditionExpression xsi:type="bpmn:tFormalExpression">${encode(f.condition)}</bpmn:conditionExpression>` : "";
  return `    <bpmn:sequenceFlow id="${encode(f.id)}" sourceRef="${encode(f.from)}" targetRef="${encode(f.to)}">${cond}</bpmn:sequenceFlow>`;
}

function nodeXml(n) {
  const name = encode(typeof n.name === "object" ? n.name.en : (n.name || n.id));
  if (n.type === NODE.START) return `    <bpmn:startEvent id="${encode(n.id)}" name="${name}" />`;
  if (n.type === NODE.END) return `    <bpmn:endEvent id="${encode(n.id)}" name="${name}" />`;
  if (n.type === NODE.SERVICE) return `    <bpmn:serviceTask id="${encode(n.id)}" name="${name}" implementation="${encode(n.service || "echo")}" />`;
  if (n.type === NODE.USER) return `    <bpmn:userTask id="${encode(n.id)}" name="${name}" camunda:candidateGroups="${encode(n.role || "Managers")}" />`;
  if (n.type === NODE.SCRIPT) return `    <bpmn:scriptTask id="${encode(n.id)}" name="${name}" />`;
  if (n.type === NODE.RULE) return `    <bpmn:businessRuleTask id="${encode(n.id)}" name="${name}" />`;
  if (n.type === NODE.CALL) return `    <bpmn:callActivity id="${encode(n.id)}" name="${name}" calledElement="${encode(n.calledElement || "")}" />`;
  if (n.type === NODE.XOR) return `    <bpmn:exclusiveGateway id="${encode(n.id)}" name="${name}"${n.default ? ` default="${encode(n.default)}"` : ""} />`;
  if (n.type === NODE.AND) return `    <bpmn:parallelGateway id="${encode(n.id)}" name="${name}" />`;
  if (n.type === NODE.OR) return `    <bpmn:inclusiveGateway id="${encode(n.id)}" name="${name}" />`;
  if (n.type === NODE.EVENT) return `    <bpmn:eventBasedGateway id="${encode(n.id)}" name="${name}" />`;
  if (n.type === NODE.CATCH && n.event === "timer") {
    return `    <bpmn:intermediateCatchEvent id="${encode(n.id)}" name="${name}"><bpmn:timerEventDefinition><bpmn:timeDuration>${encode(n.duration || "PT0S")}</bpmn:timeDuration></bpmn:timerEventDefinition></bpmn:intermediateCatchEvent>`;
  }
  if (n.type === NODE.CATCH) {
    return `    <bpmn:intermediateCatchEvent id="${encode(n.id)}" name="${name}"><bpmn:messageEventDefinition messageRef="${encode(n.message || "Message")}" /></bpmn:intermediateCatchEvent>`;
  }
  if (n.type === NODE.SUB) return null;
  return `    <bpmn:task id="${encode(n.id)}" name="${name}" />`;
}

function boundaryXml(b) {
  const inner = b.event === "error"
    ? `<bpmn:errorEventDefinition errorRef="${encode(b.errorCode || "Error")}" />`
    : `<bpmn:timerEventDefinition><bpmn:timeDuration>${encode(b.duration || "PT0S")}</bpmn:timeDuration></bpmn:timerEventDefinition>`;
  return `    <bpmn:boundaryEvent id="${encode(b.id)}" attachedToRef="${encode(b.attachedTo)}" cancelActivity="${b.interrupting === false ? "false" : "true"}">${inner}</bpmn:boundaryEvent>`;
}

export function exportBpmn(definition) {
  const def = clone(definition);
  const lines = [];
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  lines.push(`<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:camunda="http://camunda.org/schema/1.0/bpmn" id="Defs_${encode(def.id)}" targetNamespace="https://xudaniel.github.io/webmethods-bpms-academy">`);
  lines.push(`  <bpmn:process id="${encode(def.id)}" name="${encode(typeof def.name === "object" ? def.name.en : (def.name || def.id))}" isExecutable="true">`);
  (def.nodes || []).forEach((n) => { const x = nodeXml(n); if (x) lines.push(x); });
  (def.subProcesses || []).forEach((sp) => {
    lines.push(`    <bpmn:subProcess id="${encode(sp.id)}">`);
    (sp.nodes || []).forEach((n) => { const x = nodeXml(n); if (x) lines.push("  " + x); });
    (sp.flows || []).forEach((f) => lines.push("  " + flowXml(f)));
    lines.push(`    </bpmn:subProcess>`);
  });
  (def.boundaryEvents || []).forEach((b) => lines.push(boundaryXml(b)));
  (def.flows || []).forEach((f) => lines.push(flowXml(f)));
  lines.push(`  </bpmn:process>`);
  lines.push(`</bpmn:definitions>`);
  return lines.join("\n");
}

export function roundTrip(definition) {
  return parseBpmn(exportBpmn(definition));
}

export { parseBpmn as importBpmnXml, exportBpmn as exportBpmnXml };
