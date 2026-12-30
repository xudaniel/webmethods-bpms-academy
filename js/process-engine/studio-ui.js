// Modeler, time-travel replay and share-link UI for engine.html. Teaching simulation, not IBM software.
import { PALETTE, emptyModel, fromDefinition, toDefinition, addNode, moveNode, connect, updateNode, updateFlow, removeItem, validateModel, ensureLayout, scopeGraph, findNode } from "./modeler.js";
import { replayAt, replayDiff } from "./replay.js";
import { hashFor, readShareHash, shareUrl } from "./share.js";
import { importBpmnXml, exportBpmnXml } from "./bpmn.js";
import { templates } from "./templates.js";

const L = window.L || ((en) => en);
const $ = (id) => document.getElementById(id);

function labelOf(node) {
  if (!node) return "";
  if (node.name && typeof node.name === "object") return window.LANG === "zh" ? node.name.zh : node.name.en;
  return node.name || node.id;
}

function svgPoint(svg, event) {
  const pt = svg.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: event.offsetX, y: event.offsetY };
  const p = pt.matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

export function createStudioUi(hooks) {
  let model = fromDefinition(templates[0]);
  let selected = null;
  let scopeId = null;
  let connectFrom = null;
  let drag = null;
  let playTimer = null;
  let replayIndex = 0;
  let events = [];

  function toast(msg, bad) { if (hooks.toast) hooks.toast(msg, bad); }

  function setTab(name) {
    document.querySelectorAll("[data-pe-tab]").forEach((btn) => btn.classList.toggle("on", btn.dataset.peTab === name));
    document.querySelectorAll("[data-pe-pane]").forEach((pane) => { pane.hidden = pane.dataset.pePane !== name; });
  }

  function renderPalette() {
    $("pe-palette").innerHTML = PALETTE.map((p) =>
      `<button type="button" class="btn secondary" data-add="${p.type}">${window.LANG === "zh" ? p.label.zh : p.label.en}</button>`
    ).join("");
  }

  function nodeClass(id, frame) {
    if (!frame) return selected === id ? "sel" : "";
    if ((frame.failed || []).indexOf(id) >= 0) return "bad";
    if ((frame.waiting || []).indexOf(id) >= 0 || (frame.active || []).indexOf(id) >= 0) return "run";
    if ((frame.completed || []).indexOf(id) >= 0) return "ok";
    return selected === id ? "sel" : "";
  }

  function renderCanvas(targetId, frame) {
    const box = $(targetId);
    if (!box) return;
    ensureLayout(model);
    const graph = targetId === "pe-modeler" ? scopeGraph(model, scopeId) : { nodes: model.nodes || [], flows: model.flows || [] };
    const nodes = (graph.nodes || []).concat(targetId === "pe-modeler" && !scopeId ? (model.boundaryEvents || []) : []);
    const w = Math.max(320, box.clientWidth || 640);
    const h = 280;
    const lines = (graph.flows || []).map((f) => {
      const a = model.layout[f.from], b = model.layout[f.to];
      if (!a || !b) return "";
      const sel = selected === f.id ? " sel" : "";
      return `<line class="pe-flow${sel}" data-flow="${f.id}" x1="${a.x + 50}" y1="${a.y + 16}" x2="${b.x + 50}" y2="${b.y + 16}" stroke="#8d8d8d" />`;
    }).join("");
    const rects = nodes.map((n) => {
      const p = model.layout[n.id] || { x: 20, y: 20 };
      return `<g class="pe-node ${nodeClass(n.id, frame)}" data-id="${n.id}" transform="translate(${p.x},${p.y})"><rect width="110" height="36" rx="8"></rect><text x="55" y="22" text-anchor="middle">${labelOf(n)}</text></g>`;
    }).join("");
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img">${lines}${rects}</svg>`;
  }

  function knownIds() {
    return templates.map((t) => t.id).concat([model.id]);
  }

  function renderIssues() {
    const issues = validateModel(model, knownIds());
    $("pe-issues").innerHTML = issues.length
      ? issues.map((d) => `<button type="button" class="lab-choice ${d.severity === "warning" ? "" : "bad"}" data-issue="${d.nodeId || d.flowId || ""}">${d.code}: ${d.message}</button>`).join("")
      : `<p class="lab-status ok">${L("Model is structurally valid.", "模型结构有效。")}</p>`;
  }

  function fillInspector() {
    const box = $("pe-inspect");
    if (!selected) { box.innerHTML = `<p class="lab-empty">${L("Select a node or flow.", "请选择节点或连线。")}</p>`; return; }
    const node = findNode(model, selected);
    const flow = (scopeGraph(model, scopeId).flows || []).find((f) => f.id === selected) || model.flows.find((f) => f.id === selected);
    if (flow) {
      box.innerHTML = `<label>${L("Condition", "条件")}<input id="insp-cond" value="${flow.condition || ""}"></label>
        <label><input id="insp-def" type="checkbox" ${flow.default ? "checked" : ""}> ${L("Default", "默认")}</label>
        <button class="btn" type="button" id="insp-save">${L("Save", "保存")}</button>`;
      return;
    }
    if (!node) { box.innerHTML = ""; return; }
    box.innerHTML = `<label>ID <input id="insp-id" value="${node.id}"></label>
      <label>${L("Name", "名称")}<input id="insp-name" value="${labelOf(node)}"></label>
      <label>${L("Handler / expression", "处理程序 / 表达式")}<input id="insp-handler" value="${node.service || node.role || node.duration || node.errorCode || ""}"></label>
      <label>SLA / timer <input id="insp-sla" value="${node.sla || node.duration || ""}"></label>
      <label>${L("Retry count", "重试次数")}<input id="insp-retry" type="number" value="${(node.retry && node.retry.max) || 0}"></label>
      <label>${L("Error boundary target", "错误边界目标")}<input id="insp-err" value="${node.to || ""}"></label>
      <label>${L("Called model", "被调用模型")}<input id="insp-call" value="${node.calledElement || ""}"></label>
      <label>${L("Loop condition", "循环条件")}<input id="insp-loop" value="${(node.loop && node.loop.condition) || ""}"></label>
      <label>${L("Maximum iterations", "最大迭代")}<input id="insp-max" type="number" value="${(node.loop && node.loop.max) || ""}"></label>
      <label>${L("Overflow target", "超限目标")}<input id="insp-over" value="${(node.loop && node.loop.exceededTo) || ""}"></label>
      <label>${L("Join timeout", "合流超时")}<input id="insp-join" value="${node.joinTimeout || ""}"></label>
      <button class="btn" type="button" id="insp-save">${L("Save", "保存")}</button>
      ${node.type === "subProcess" ? `<button class="btn secondary" type="button" id="insp-open">${L("Open subprocess", "打开子流程")}</button>` : ""}
      ${scopeId ? `<button class="btn secondary" type="button" id="insp-up">${L("Back to parent", "返回父流程")}</button>` : ""}
      <button class="btn secondary" type="button" id="insp-del">${L("Remove", "删除")}</button>`;
  }

  function renderModeler() {
    renderPalette();
    renderCanvas("pe-modeler", null);
    renderIssues();
    fillInspector();
    $("pe-xml").value = exportBpmnXml(toDefinition(model));
  }

  function applyInspector() {
    const flow = model.flows.find((f) => f.id === selected);
    if (flow) {
      model = updateFlow(model, flow.id, { condition: $("insp-cond").value || undefined, default: $("insp-def").checked });
      renderModeler();
      return;
    }
    const name = $("insp-name") ? $("insp-name").value : selected;
    const patch = { name: { en: name, zh: name } };
    if ($("insp-id") && $("insp-id").value) patch.id = $("insp-id").value;
    const handler = $("insp-handler") && $("insp-handler").value;
    const node = model.nodes.find((n) => n.id === selected);
    if (node && node.type === "serviceTask") patch.service = handler || "echo";
    if (node && node.type === "userTask") patch.role = handler || "Managers";
    if ($("insp-sla") && $("insp-sla").value) {
      if (node && node.type === "userTask") patch.sla = $("insp-sla").value;
      else patch.duration = $("insp-sla").value;
    }
    if ($("insp-retry")) patch.retry = { max: Number($("insp-retry").value) || 0, backoffMs: 10 };
    if ($("insp-err") && $("insp-err").value) patch.to = $("insp-err").value;
    if ($("insp-call") && $("insp-call").value) patch.calledElement = $("insp-call").value;
    if ($("insp-loop") && $("insp-loop").value) {
      patch.loop = {
        condition: $("insp-loop").value,
        max: Number($("insp-max") && $("insp-max").value) || 0,
        exceededTo: ($("insp-over") && $("insp-over").value) || undefined
      };
    }
    if ($("insp-join") && $("insp-join").value) patch.joinTimeout = $("insp-join").value;
    model = updateNode(model, selected, patch);
    if (patch.id) selected = patch.id;
    renderModeler();
  }

  function bindCanvas(svgBox) {
    svgBox.addEventListener("pointerdown", (e) => {
      const g = e.target.closest("[data-id]");
      const line = e.target.closest("[data-flow]");
      if (line) { selected = line.dataset.flow; connectFrom = null; fillInspector(); renderCanvas("pe-modeler"); return; }
      if (!g) { selected = null; fillInspector(); return; }
      const id = g.dataset.id;
      if (connectFrom && connectFrom !== id) {
        model = connect(model, connectFrom, id, null, scopeId);
        connectFrom = null;
        selected = id;
        renderModeler();
        return;
      }
      selected = id;
      const svg = svgBox.querySelector("svg");
      const p = svgPoint(svg, e);
      const origin = model.layout[id] || { x: 0, y: 0 };
      drag = { id, dx: p.x - origin.x, dy: p.y - origin.y };
      fillInspector();
      renderCanvas("pe-modeler");
    });
    svgBox.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const svg = svgBox.querySelector("svg");
      const p = svgPoint(svg, e);
      model = moveNode(model, drag.id, p.x - drag.dx, p.y - drag.dy);
      renderCanvas("pe-modeler");
    });
    svgBox.addEventListener("pointerup", () => { drag = null; });
  }

  function renderReplay() {
    const max = Math.max(0, events.length - 1);
    $("pe-replay-slider").max = String(max);
    $("pe-replay-slider").value = String(replayIndex);
    const pack = replayDiff(events, replayIndex);
    const frame = pack.frame;
    $("pe-replay-status").textContent = L("Step", "步骤") + " " + replayIndex + " / " + max + " · " + (frame.status || "");
    renderCanvas("pe-replay-graph", frame);
    const d = pack.diff;
    $("pe-diff").textContent = JSON.stringify(d, null, 2);
    $("pe-replay-pipe").textContent = JSON.stringify(frame.pipeline || {}, null, 2);
  }

  async function loadEvents() {
    const client = hooks.client();
    const inst = hooks.instance();
    if (!client || !inst) { events = []; renderReplay(); return; }
    const got = await client.getInstance(inst.id);
    events = (got.snapshot && got.snapshot.audit) || [];
    replayIndex = Math.max(0, events.length - 1);
    renderReplay();
  }

  function stopPlay() {
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
  }

  async function deployAndRun() {
    const issues = validateModel(model, knownIds()).filter((d) => d.severity !== "warning");
    if (issues.length) { toast(issues[0].message, true); return; }
    const def = toDefinition(model);
    const client = hooks.client();
    await client.deploy({ definition: def });
    hooks.setDefinition(def);
    const started = await client.start(def.id, { orderId: "PO-MODEL", amount: 1200, tier: "STD" });
    hooks.setInstance(started.instance);
    toast(L("Deployed and started.", "已部署并启动。"));
    setTab("run");
    await hooks.refresh();
  }

  function bind() {
    document.querySelectorAll("[data-pe-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTab(btn.dataset.peTab);
        if (btn.dataset.peTab === "modeler") renderModeler();
        if (btn.dataset.peTab === "monitor") loadEvents().catch((e) => toast(e.message, true));
      });
    });
    $("pe-palette").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add]");
      if (!btn) return;
      const added = addNode(model, btn.dataset.add, null, scopeId);
      model = added.model;
      selected = added.id;
      renderModeler();
    });
    $("pe-connect").addEventListener("click", () => {
      connectFrom = selected;
      toast(connectFrom ? L("Click the target node.", "请点击目标节点。") : L("Select a source node first.", "请先选择源节点。"));
    });
    $("pe-inspect").addEventListener("click", (e) => {
      if (e.target.id === "insp-save") applyInspector();
      if (e.target.id === "insp-open" && selected) {
        const node = findNode(model, selected);
        scopeId = (node && (node.subProcessId || node.id)) || selected;
        selected = null;
        renderModeler();
      }
      if (e.target.id === "insp-up") { scopeId = null; selected = null; renderModeler(); }
      if (e.target.id === "insp-del" && selected) { model = removeItem(model, selected); selected = null; renderModeler(); }
    });
    $("pe-issues").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-issue]");
      if (!btn || !btn.dataset.issue) return;
      selected = btn.dataset.issue;
      fillInspector();
      renderCanvas("pe-modeler");
    });
    $("pe-xml-import").addEventListener("click", () => {
      try {
        model = fromDefinition(importBpmnXml($("pe-xml").value));
        renderModeler();
        toast(L("BPMN imported into the modeler.", "BPMN 已导入建模器。"));
      } catch (err) { toast(err.message, true); }
    });
    $("pe-xml-export").addEventListener("click", () => { $("pe-xml").value = exportBpmnXml(toDefinition(model)); });
    $("pe-deploy-run").addEventListener("click", () => deployAndRun().catch((e) => toast(e.message, true)));
    $("pe-share").addEventListener("click", async () => {
      try {
        const url = shareUrl(location.href, toDefinition(model));
        history.replaceState(null, "", hashFor(toDefinition(model)));
        if (navigator.clipboard) await navigator.clipboard.writeText(url);
        toast(L("Share link copied.", "分享链接已复制。"));
      } catch (err) { toast(err.message, true); }
    });
    $("pe-replay-play").addEventListener("click", () => {
      stopPlay();
      playTimer = setInterval(() => {
        if (replayIndex >= events.length - 1) { stopPlay(); return; }
        replayIndex += 1;
        renderReplay();
      }, 600);
    });
    $("pe-replay-pause").addEventListener("click", stopPlay);
    $("pe-replay-back").addEventListener("click", () => { stopPlay(); replayIndex = Math.max(0, replayIndex - 1); renderReplay(); });
    $("pe-replay-fwd").addEventListener("click", () => { stopPlay(); replayIndex = Math.min(events.length - 1, replayIndex + 1); renderReplay(); });
    $("pe-replay-slider").addEventListener("input", () => { stopPlay(); replayIndex = Number($("pe-replay-slider").value) || 0; renderReplay(); });
    bindCanvas($("pe-modeler"));
    window.addEventListener("hashchange", () => loadShared());
  }

  function loadShared() {
    try {
      const shared = readShareHash(location.hash);
      if (!shared) return;
      model = fromDefinition(shared);
      setTab("modeler");
      renderModeler();
      toast(L("Shared model loaded.", "已加载分享的模型。"));
    } catch (err) { toast(err.message, true); }
  }

  function syncFromDefinition(def) {
    if (def) { model = fromDefinition(def); scopeId = null; }
  }

  bind();
  loadShared();
  setTab("run");
  return { renderModeler, loadEvents, syncFromDefinition, setTab, replayAt };
}
