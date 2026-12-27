// Process IR helpers: nodes, flows, scopes. Isomorphic.
import { clone } from "./util.js";

export const NODE = {
  START: "startEvent",
  END: "endEvent",
  SERVICE: "serviceTask",
  USER: "userTask",
  SCRIPT: "scriptTask",
  RULE: "businessRuleTask",
  SUB: "subProcess",
  CALL: "callActivity",
  XOR: "exclusiveGateway",
  AND: "parallelGateway",
  OR: "inclusiveGateway",
  EVENT: "eventBasedGateway",
  CATCH: "intermediateCatchEvent",
  THROW: "intermediateThrowEvent"
};

export function indexDefinition(def) {
  const nodes = {};
  (def.nodes || []).forEach((n) => { nodes[n.id] = n; });
  (def.subProcesses || []).forEach((sp) => {
    (sp.nodes || []).forEach((n) => { nodes[n.id] = Object.assign({ scope: sp.id }, n); });
  });
  const outgoing = {};
  const incoming = {};
  const allFlows = (def.flows || []).concat(...(def.subProcesses || []).map((sp) => sp.flows || []));
  allFlows.forEach((f) => {
    (outgoing[f.from] || (outgoing[f.from] = [])).push(f);
    (incoming[f.to] || (incoming[f.to] = [])).push(f);
  });
  return { def, nodes, outgoing, incoming, flows: allFlows };
}

export function startNode(index, scope) {
  return Object.values(index.nodes).find((n) => n.type === NODE.START && (n.scope || null) === (scope || null));
}

export function boundaryEvents(def, nodeId) {
  return (def.boundaryEvents || []).filter((b) => b.attachedTo === nodeId);
}

export function normalizeDefinition(input) {
  const def = clone(input);
  if (!def.id) throw new Error("definition needs an id");
  def.nodes = def.nodes || [];
  def.flows = def.flows || [];
  def.boundaryEvents = def.boundaryEvents || [];
  def.subProcesses = def.subProcesses || [];
  def.enabled = def.enabled !== false;
  return def;
}
