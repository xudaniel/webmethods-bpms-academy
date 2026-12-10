// BPM Sandbox UI (sandbox.html). Draws seven small "apps" on top of the engine in js/sandbox/engine.js:
// Missions, Request, Designer, My Inbox, Monitor, Rules and Server. The whole sandbox state is one JSON
// object, saved in this browser only. Names, statuses and actions follow IBM's public 12.1 documentation;
// the look is this academy's own. A teaching simulation, not IBM software.
(function () {
  "use strict";
  const zh = window.LANG === "zh";
  const T = (en, z) => (zh && z != null ? z : en);
  const t = (o) => (o == null ? "" : typeof o === "string" ? o : zh ? o.zh || o.en : o.en);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (id) => document.getElementById(id);
  const D = window.SBX_DATA, X = window.SBX, E = X.create(D);
  const KEY = "wm-academy-sandbox-v2";
  const MODEL = "PurchaseRequest", RULE = "ApprovalPolicy";

  // ---------- state ----------
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 2 && s.models && s.models[MODEL] ? s : null; } catch (e) { return null; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: the sandbox still works until the page closes */ } }
  let S = load() || E.newState();
  const ui = { app: "missions", inst: null, task: null, step: null, tx: null, monTab: "instances", filter: "", problems: null, lastRequest: null,
    showPipe: {}, resubStep: null, test: { amount: "1200", budgetOk: "true" }, testResult: null, confirmReset: false, toast: null };
  const me = () => E.userById[S.user];
  const model = () => S.models[MODEL];
  const draft = () => model().draft;

  const fmt = (ms) => new Date(ms).toLocaleString(zh ? "zh-CN" : "en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  const stepName = (def, id) => { const s = def.steps.find((x) => x.id === id); return s ? t(s.label) : id; };
  const chip = (status) => {
    const cls = { Completed: "ok", Started: "run", Active: "run", Failed: "bad", Suspended: "hold", Stopped: "hold", Waiting: "hold", Canceled: "hold", Expired: "hold", Resumed: "run", "Unsatisfied Join": "hold" }[status] || "";
    return `<span class="sb-status ${cls}">${esc(status)}</span>`;
  };
  const opText = (c) => `${c.field} ${c.op === "<=" ? "≤" : c.op === ">=" ? "≥" : c.op === "!=" ? "≠" : c.op} ${c.value}`;

  // ---------- messages ----------
  const CODES = {
    NO_PRIVILEGE: ["{who} does not have the privilege for this action.", "{who} 没有执行这个操作的权限。"],
    NO_PRIVILEGE_MODIFY: ["{who} may resubmit, but may not change the pipeline first. That needs the Modify and Resubmit privilege.", "{who} 可以重新提交，但不能先修改 pipeline。这需要 Modify and Resubmit 权限。"],
    WRONG_STATUS: ["The instance is not in a status that allows this action.", "实例当前的状态不允许这个操作。"],
    NOT_RESUBMITTABLE: ["This step cannot be resubmitted.", "这个步骤不能重新提交。"],
    LOST: ["The engine lost this instance's status in a restart, so it cannot continue.", "引擎在重启时丢失了这个实例的状态，它无法继续。"],
    NOT_ACCEPTED: ["Accept the task first. Only the person who accepted a task can complete or release it.", "请先 Accept 任务。只有接受任务的人才能完成或释放它。"],
    ACCEPTED_BY_OTHER: ["You cannot accept this task: {by} has already accepted it.", "你不能接受这个任务：{by} 已经接受了它。"],
    BELOW_MINIMUM: ["The logging level cannot go below the Minimum Logging Level that the developer set in Designer for this version ({min}).", "日志级别不能低于开发人员在 Designer 里为这个版本设的 Minimum Logging Level（{min}）。"],
    NOT_ASSIGNED: ["This task is not assigned to {who}.", "这个任务没有分配给 {who}。"],
    NOT_ACTIVE: ["This task is no longer Active.", "这个任务已不是 Active 状态。"],
    NO_VERSION: ["That version is not on the server.", "服务器上没有这个版本。"]
  };
  const NEED = { NO_PRIVILEGE_MODIFY: "monitor.modify" };
  function toast(html, bad, switchTo, extra) { ui.toast = { html, bad: !!bad, switchTo: switchTo || null, extra: extra || "" }; }
  // Report an engine result; for a missing privilege, offer the user who has it.
  function report(r, okHtml, privilege) {
    if (r.ok) { if (okHtml) toast(okHtml); return true; }
    const m = CODES[r.code] || [r.code, r.code];
    const need = NEED[r.code] || (r.code === "NO_PRIVILEGE" ? privilege : null);
    const other = need ? D.users.find((u) => u.privileges.indexOf(need) >= 0) : null;
    let html = esc(T(m[0], m[1]).replace("{who}", me().name).replace("{by}", r.by || "").replace("{min}", r.minimum || ""));
    if (need) html += " " + esc(T("Privilege needed: ", "需要的权限：") + t(D.privileges[need]) + ".");
    toast(html, true, other ? other.id : null);
    return false;
  }
  function needs(privilege) {
    if (E.can(S.user, privilege)) return true;
    report({ ok: false, code: "NO_PRIVILEGE" }, null, privilege);
    return false;
  }

  // ---------- diagram: a small layered layout, top to bottom ----------
  function wrap(text, max) {
    text = String(text);
    const cjk = /[㐀-鿿]/.test(text);
    if (cjk) { const n = Math.ceil(max * 0.6); if (text.length <= n) return [text]; return [text.slice(0, n), text.length > 2 * n ? text.slice(n, 2 * n - 1) + "…" : text.slice(n)]; }
    const words = text.split(" "), lines = [""];
    words.forEach((w) => { const cur = lines[lines.length - 1]; if (!cur) lines[lines.length - 1] = w; else if ((cur + " " + w).length <= max) lines[lines.length - 1] = cur + " " + w; else lines.push(w); });
    if (lines.length > 2) { lines[1] = (lines[1] + " " + lines.slice(2).join(" ")).slice(0, max - 1) + "…"; lines.length = 2; }
    return lines;
  }
  function layout(def) {
    const byId = {}; def.steps.forEach((s) => { byId[s.id] = s; });
    const tx = def.transitions.filter((x) => byId[x.from] && byId[x.to]);
    const layer = {}; def.steps.forEach((s) => { layer[s.id] = 0; });
    for (let k = 0; k < def.steps.length; k++) {
      let changed = false;
      tx.forEach((x) => { if (layer[x.to] < layer[x.from] + 1 && layer[x.from] + 1 < def.steps.length + 1) { layer[x.to] = layer[x.from] + 1; changed = true; } });
      if (!changed) break;
    }
    const rows = [], up = {}, down = {}, chains = {};
    const put = (l, node) => { (rows[l] = rows[l] || []).push(node); };
    def.steps.forEach((s) => put(layer[s.id], { id: s.id, w: 112 }));
    const link = (a, b) => { (down[a] = down[a] || []).push(b); (up[b] = up[b] || []).push(a); };
    tx.forEach((x) => {
      const a = layer[x.from], b = layer[x.to], chain = [x.from];
      if (b > a + 1) for (let l = a + 1; l < b; l++) { const id = x.id + "#" + l; put(l, { id, w: 34, dummy: true }); chain.push(id); }
      chain.push(x.to); chains[x.id] = chain;
      if (b > a) for (let i = 0; i < chain.length - 1; i++) link(chain[i], chain[i + 1]);
    });
    for (let l = 0; l < rows.length; l++) rows[l] = rows[l] || [];
    const sweep = (l, nb) => {
      const prev = rows[l + (nb === up ? -1 : 1)] || [], pos = {};
      prev.forEach((n, i) => { pos[n.id] = i; });
      const key = rows[l].map((n, i) => { const a = (nb[n.id] || []).filter((id) => pos[id] !== undefined); return { n, i, b: a.length ? a.reduce((s, id) => s + pos[id], 0) / a.length : i }; });
      key.sort((p, q) => p.b - q.b || p.i - q.i);
      rows[l] = key.map((k) => k.n);
    };
    for (let pass = 0; pass < 2; pass++) {
      for (let l = 1; l < rows.length; l++) sweep(l, up);
      for (let l = rows.length - 2; l >= 0; l--) sweep(l, down);
    }
    for (let l = 1; l < rows.length; l++) sweep(l, up);
    const LH = 78, pos = {};
    rows.forEach((row, l) => {
      const total = row.reduce((s, n) => s + n.w, 0);
      let x = -total / 2;
      row.forEach((n, i) => { pos[n.id] = { x: x + n.w / 2, y: 34 + l * LH, w: n.w, dummy: n.dummy, i, n: row.length, l }; x += n.w; });
    });
    // keep a long transition in one column: its bend points share the outermost x, then neighbours make room
    Object.keys(chains).forEach((id) => {
      const mid = chains[id].slice(1, -1); if (!mid.length) return;
      const far = mid.reduce((m, d) => (Math.abs(pos[d].x) > Math.abs(m) ? pos[d].x : m), 0);
      mid.forEach((d) => { pos[d].x = far; });
    });
    rows.forEach((row) => {
      const sorted = row.map((n) => pos[n.id]).sort((a, b) => a.x - b.x);
      for (let i = 1; i < sorted.length; i++) { const min = sorted[i - 1].x + (sorted[i - 1].w + sorted[i].w) / 2; if (sorted[i].x < min) sorted[i].x = min; }
    });
    let minX = 0, maxX = 0;
    Object.keys(pos).forEach((id) => { minX = Math.min(minX, pos[id].x - pos[id].w / 2); maxX = Math.max(maxX, pos[id].x + pos[id].w / 2); });
    const PAD = 40;
    Object.keys(pos).forEach((id) => { pos[id].x += PAD - minX; });
    return { pos, chains, layer, tx, byId, W: maxX - minX + 2 * PAD, H: rows.length * LH + 10 };
  }
  // opts: { sel, inst (overlay a running instance), act (data-act for a tap on a node) }
  function diagram(def, opts) {
    opts = opts || {};
    const L = layout(def), pos = L.pos, inst = opts.inst;
    const half = (s) => (s.type === "start" || s.type === "end" ? 13 : s.type === "xor" || s.type === "and" ? 17 : 23);
    let edges = "", labels = "", nodes = "";
    // the name of a gateway or event goes beside it, on the side with more room
    const all = Object.keys(pos).map((k) => pos[k]);
    const sideOf = (p) => {
      if (p.n === 1 || p.i === p.n - 1) return 1;
      if (p.i === 0) return -1;
      let r = Infinity, l = Infinity;
      all.forEach((q) => { if (q !== p && q.y === p.y) { if (q.x > p.x) r = Math.min(r, q.x - p.x); else l = Math.min(l, p.x - q.x); } });
      return r >= l ? 1 : -1;
    };
    // boxes that an edge label must not cover: every step shape and the name beside a gateway or event
    const boxes = [];
    def.steps.forEach((s) => {
      const p = pos[s.id];
      if (s.type === "service" || s.type === "rule" || s.type === "user") boxes.push([p.x - 54, p.y - 25, p.x + 54, p.y + 25]);
      else {
        const side = sideOf(p);
        const w = Math.min(14, Math.max.apply(null, wrap(t(s.label), 14).map((l) => l.length))) * (/[㐀-鿿]/.test(t(s.label)) ? 11 : 6) + 6;
        boxes.push([p.x - 19, p.y - 19, p.x + 19, p.y + 19]);
        boxes.push(side > 0 ? [p.x + 19, p.y - 14, p.x + 22 + w, p.y + 14] : [p.x - 22 - w, p.y - 14, p.x - 19, p.y + 14]);
      }
    });
    const hits = (r) => boxes.some((b) => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]);
    const todo = [];
    L.tx.forEach((x) => {
      const chain = L.chains[x.id], from = L.byId[x.from], to = L.byId[x.to];
      const back = L.layer[x.to] <= L.layer[x.from];
      const pts = chain.map((id, i) => {
        const p = pos[id];
        if (i === 0) return { x: p.x, y: p.y + (back ? 0 : half(from)) };
        if (i === chain.length - 1) return { x: p.x, y: p.y - (back ? 0 : half(to) + 3) };
        return { x: p.x, y: p.y };
      });
      let d = `M${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], my = (p.y + q.y) / 2; d += ` C${p.x} ${my} ${q.x} ${my} ${q.x} ${q.y}`; }
      const st = inst ? inst.tx[x.id] : undefined;
      edges += `<path class="edge${st === true ? " on" : st === false ? " off" : ""}${opts.selTx === x.id ? " on" : ""}" d="${d}" marker-end="url(#sb-arrow)"/>`;
      const text = x.else ? "Default" : x.cond && x.cond.field ? opText(x.cond) : "";
      if (text) todo.push({ text, pts });
    });
    // put each label on its own line, at the first free spot, starting near the step the condition belongs to
    const at = (p, q, u) => { const my = (p.y + q.y) / 2, v = 1 - u; return { x: v * v * v * p.x + 3 * v * v * u * p.x + 3 * v * u * u * q.x + u * u * u * q.x, y: v * v * v * p.y + 3 * v * v * u * my + 3 * v * u * u * my + u * u * u * q.y }; };
    todo.sort((a, b) => a.pts.length - b.pts.length).forEach((o) => {
      const w = o.text.length * (/[㐀-鿿]/.test(o.text) ? 10 : 5.4) + 8;
      let best = null;
      for (let i = 1; i < o.pts.length && !best; i++) {
        for (const u of [0.5, 0.35, 0.65, 0.22, 0.8]) {
          const c = at(o.pts[i - 1], o.pts[i], u), x = Math.max(w / 2 + 1, Math.min(L.W - w / 2 - 1, c.x));
          const r = [x - w / 2, c.y - 8, x + w / 2, c.y + 6];
          if (!hits(r)) { best = { x, y: c.y, r }; break; }
        }
      }
      if (!best) { const c = at(o.pts[0], o.pts[1], 0.5); best = { x: c.x, y: c.y, r: [c.x - w / 2, c.y - 8, c.x + w / 2, c.y + 6] }; }
      boxes.push(best.r);
      labels += `<rect x="${best.x - w / 2}" y="${best.y - 8}" width="${w}" height="14" rx="3" fill="#fff" opacity=".92"/><text class="elabel" x="${best.x}" y="${best.y + 3}" text-anchor="middle">${esc(o.text)}</text>`;
    });
    def.steps.forEach((s) => {
      const p = pos[s.id], st = inst ? inst.st[s.id] : null;
      const cls = ["node", opts.sel === s.id ? "sel" : "", st === "done" ? "done" : st === "waiting" ? "active" : st === "failed" ? "failed" : st === "dead" ? "dead" : ""].filter(Boolean).join(" ");
      const name = t(s.label), kind = t(D.stepTypes[s.type]);
      let g = "";
      if (s.type === "service" || s.type === "rule" || s.type === "user") {
        const lines = wrap(name, 17), icon = s.type === "user" ? "👤 " : s.type === "rule" ? "▦ " : "⚙ ";
        g += `<rect x="${p.x - 52}" y="${p.y - 23}" width="104" height="46" rx="8"/>`;
        g += `<text class="kind" x="${p.x}" y="${p.y - 11}" text-anchor="middle">${esc(icon + kind + (s.type === "user" && Number(s.expireHours) > 0 ? " · ⏱ " + Number(s.expireHours) + " h" : ""))}</text>`;
        lines.forEach((ln, i) => { g += `<text x="${p.x}" y="${p.y + (lines.length === 1 ? 8 : 3 + i * 12)}" text-anchor="middle">${esc(ln)}</text>`; });
      } else {
        if (s.type === "start" || s.type === "end") g += `<circle cx="${p.x}" cy="${p.y}" r="13"${s.type === "end" ? ' style="stroke-width:3.5"' : ""}/>`;
        else g += `<polygon points="${p.x},${p.y - 17} ${p.x + 17},${p.y} ${p.x},${p.y + 17} ${p.x - 17},${p.y}"/><text x="${p.x}" y="${p.y + 5}" text-anchor="middle" style="font-size:15px;font-weight:700">${s.type === "xor" ? "×" : "+"}</text>`;
        const lines = wrap(name, 14);
        const side = sideOf(p);
        // a transparent area over the shape and its label, so a tap on the label selects the step too
        g += `<rect class="hit" x="${side > 0 ? p.x - 18 : p.x - 112}" y="${p.y - 18}" width="130" height="36"/>`;
        lines.forEach((ln, i) => {
          g += `<text x="${p.x + side * 22}" y="${p.y + (lines.length === 1 ? 4 : -2 + i * 12)}" text-anchor="${side > 0 ? "start" : "end"}" style="paint-order:stroke;stroke:#fff;stroke-width:3px">${esc(ln)}</text>`;
        });
      }
      const label = `${kind}: ${name}${st ? " (" + st + ")" : ""}`;
      nodes += `<g class="${cls}" ${opts.act ? `data-act="${opts.act}" data-id="${esc(s.id)}" tabindex="0" role="button"` : 'role="img"'} aria-label="${esc(label)}"><title>${esc(label)}</title>${g}</g>`;
    });
    return `<div class="sb-canvas"><svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(L.W)}" height="${L.H}" viewBox="0 0 ${Math.round(L.W)} ${L.H}" role="group" aria-label="${esc(T("Process diagram: ", "流程图：") + t(def.name))}" style="margin:0 auto">
      <defs><marker id="sb-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6f6f6f"/></marker></defs>${edges}${labels}${nodes}</svg></div>`;
  }
  window.SBX_APP = { layout, diagram, state: () => S, ui, engine: E };

  // ---------- shared pieces ----------
  const path = (parts) => `<p class="sb-path">${parts.map(esc).join(" › ")}</p>`;
  const btn = (act, label, o) => { o = o || {}; return `<button type="button" class="btn${o.primary ? "" : " secondary"}" data-act="${act}"${o.id != null ? ` data-id="${esc(o.id)}"` : ""}${o.arg != null ? ` data-arg="${esc(o.arg)}"` : ""}${o.dom ? ` id="${o.dom}"` : ""}${o.disabled ? " disabled" : ""}>${label}</button>`; };
  const sel = (chg, options, value, o) => { o = o || {}; return `<select data-chg="${chg}"${o.id != null ? ` data-id="${esc(o.id)}"` : ""}${o.arg != null ? ` data-arg="${esc(o.arg)}"` : ""}${o.dom ? ` id="${o.dom}"` : ""}${o.label ? ` aria-label="${esc(o.label)}"` : ""}>${options.map((p) => `<option value="${esc(p[0])}"${String(p[0]) === String(value) ? " selected" : ""}>${esc(p[1])}</option>`).join("")}</select>`; };
  const inp = (chg, value, o) => { o = o || {}; return `<input data-chg="${chg}" value="${esc(value == null ? "" : value)}"${o.type ? ` type="${o.type}"` : ""}${o.id != null ? ` data-id="${esc(o.id)}"` : ""}${o.arg != null ? ` data-arg="${esc(o.arg)}"` : ""}${o.dom ? ` id="${o.dom}"` : ""}${o.label ? ` aria-label="${esc(o.label)}"` : ""}${o.size ? ` size="${o.size}"` : ""}${o.inputmode ? ` inputmode="${o.inputmode}"` : ""}>`; };
  function real(app) {
    const items = (D.real && D.real[app]) || [];
    if (!items.length) return "";
    const all = (window.IBM_SOURCES && window.IBM_SOURCES.all) || {};
    return `<details class="sb-real"><summary>${T("How the real product does it", "真实产品是怎么做的")}</summary><ul>${items.map((it) => {
      const refs = (it.src || []).filter((k) => all[k]).map((k) => `<a href="${esc(all[k][1])}" target="_blank" rel="noopener">${esc(all[k][0])}</a>`);
      const facts = (it.facts || []).map((f) => `<a href="index.html#knowledge" title="${T("Knowledge base fact ", "知识库事实 ")}${esc(f)}">${esc(f)}</a>`);
      return `<li>${t(it.text)}${refs.length || facts.length ? ` <span class="sources">(${refs.concat(facts).join(" · ")})</span>` : ""}</li>`;
    }).join("")}</ul></details>`;
  }
  const pre = (obj) => `<pre class="sb-pre">${esc(JSON.stringify(obj, null, 2))}</pre>`;
  const kv = (obj) => `<table class="sb-table"><tbody>${Object.keys(obj).map((k) => `<tr><th scope="row">${esc(k)}</th><td>${esc(typeof obj[k] === "object" ? JSON.stringify(obj[k]) : obj[k])}</td></tr>`).join("")}</tbody></table>`;

  // ---------- Missions ----------
  function missionState() {
    let changed = false;
    D.missions.forEach((m) => {
      m.steps.forEach((st, i) => {
        const k = m.id + ":" + i;
        if (!S.missions[k]) { let ok = false; try { ok = !!st.done(S); } catch (e) { ok = false; } if (ok) { S.missions[k] = true; changed = true; } }
      });
      if (!S.missions[m.id] && m.steps.every((st, i) => S.missions[m.id + ":" + i])) {
        S.missions[m.id] = true; changed = true;
        const html = `🎉 ${T("Mission complete: ", "任务完成：")}<strong>${esc(t(m.title))}</strong>`;
        if (!ui.toast) ui.toast = { html, bad: false, switchTo: null, extra: "" }; else if (!ui.toast.bad) ui.toast.html += "<br>" + html;
      }
    });
    return changed;
  }
  const missionsDone = () => D.missions.filter((m) => S.missions[m.id]).length;
  function vMissions() {
    const done = missionsDone(), next = D.missions.find((m) => !S.missions[m.id]);
    const names = { request: "Request", designer: "Designer", inbox: "My Inbox", monitor: "Monitor", rules: "Rules", server: "Server" };
    return `<article class="card"><h2>${T("Missions", "任务")}</h2>
      <p>${T("Eight short jobs, each a real situation. Every step checks itself as you work, in any order you like. Nothing can break: <strong>Reset sandbox</strong> on the Server tab starts again.",
        "八个小任务，每个都是真实会遇到的情况。你做的每一步都会自动打勾，顺序随意。不会弄坏任何东西：Server 页里的 <strong>Reset sandbox</strong> 可以重新开始。")}</p>
      <div class="sb-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${D.missions.length}" aria-valuenow="${done}" aria-label="${T("Missions completed", "已完成的任务")}"><span style="width:${(100 * done) / D.missions.length}%"></span></div>
      <p class="sources" id="sb-mission-count">${done} / ${D.missions.length} ${T("missions completed", "个任务已完成")}</p>
      ${D.missions.map((m) => `<div class="sb-mission${S.missions[m.id] ? " done" : ""}" id="sb-m-${m.id}">
        <h3>${S.missions[m.id] ? "✅ " : ""}${esc(t(m.title))}</h3>
        <p>${esc(t(m.story))}</p>
        <ol>${m.steps.map((st, i) => `<li class="${S.missions[m.id + ":" + i] ? "ok" : ""}">${t(st.text)}</li>`).join("")}</ol>
        <p class="who">${T("People: ", "人物：")}${m.who.map((id) => esc(E.userById[id].name + " (" + t(E.userById[id].title) + ")")).join(", ")}</p>
        ${S.missions[m.id] ? "" : `<p>${btn("go", (next === m ? T("Start: open ", "开始：打开 ") : T("Open ", "打开 ")) + names[m.app], { arg: m.app, id: m.who[0], primary: next === m })}</p>`}
      </div>`).join("")}
      ${real("missions")}</article>`;
  }

  // ---------- Request: the business form that publishes the start document ----------
  function vRequest() {
    const r = ui.lastRequest, doc = Object.assign({}, D.startDoc, ui.doc || {}, { requester: (ui.doc && ui.doc.requester) || me().name });
    let result = "";
    if (r && r.ok) {
      const inst = E.instById(S, r.id);
      result = `<p class="callout ok" id="sb-request-result">${T("The document was published. The Process Engine started instance", "文档已发布。Process Engine 启动了实例")} <strong>${esc(r.id)}</strong>${inst ? " " + T("which is now", "，当前状态") + " " + chip(inst.status) : ""}. ${btn("openInst", T("Open it in Monitor", "在 Monitor 里打开"), { id: r.id })}</p>`;
    } else if (r) {
      result = `<p class="callout" id="sb-request-result">${T("The document was published, but <strong>no process instance started</strong>. The form cannot tell you why; the server log can.", "文档已发布，但<strong>没有启动任何流程实例</strong>。表单没法告诉你原因，服务器日志可以。")} ${btn("go", T("Open the Server log", "打开 Server 日志"), { arg: "server" })}</p>`;
    }
    const mine = S.instances.slice(0, 8);
    return `<article class="card">${path([T("Purchase portal", "采购门户"), T("New request", "新建申请")])}
      <h2>${T("Request a purchase", "提交采购申请")}</h2>
      <p>${T("This is the form an employee sees. Submitting it publishes a <code>PurchaseRequest</code> document to the server; a process model that subscribes to that document starts a new instance.",
        "这是员工看到的表单。提交后会向服务器发布一份 <code>PurchaseRequest</code> 文档；订阅这种文档的流程模型会启动一个新实例。")}</p>
      <div class="sb-form">${D.docFields.map((f) => `<label>${esc(t(f.label))}${inp("doc", doc[f.field], { arg: f.field, dom: "sb-doc-" + f.field, type: f.type === "number" ? "number" : "text", inputmode: f.type === "number" ? "decimal" : null })}</label>`).join("")}</div>
      <p>${btn("submit", T("Submit request", "提交申请"), { primary: true, dom: "sb-submit" })}</p>
      ${result}
      <h3>${T("Recent requests", "最近的申请")}</h3>
      ${mine.length ? `<div class="table-wrap"><table class="sb-table"><thead><tr><th>${T("Instance", "实例")}</th><th>${T("Requester", "申请人")}</th><th>${T("Item", "物品")}</th><th>${T("Amount", "金额")}</th><th>${T("Status", "状态")}</th></tr></thead><tbody>
        ${mine.map((i) => `<tr><td>${btn("openInst", esc(i.id), { id: i.id })}</td><td>${esc(i.pipeline.requester || "")}</td><td>${esc(i.pipeline.item || "")}</td><td>${esc(i.pipeline.amount)}</td><td>${chip(i.status)}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="sb-empty">${T("No requests yet.", "还没有申请。")}</p>`}
      ${real("request")}</article>`;
  }

  // ---------- Designer ----------
  function draftDirty() {
    const m = model(), v = m.versions[String(draft().version).trim()];
    return !v || JSON.stringify(S.defs[v.defKey]) !== JSON.stringify(draft());
  }
  function vDesigner() {
    const d = draft(), m = model(), step = d.steps.find((s) => s.id === ui.step);
    const problems = ui.problems || E.validate(d, S);
    const errs = problems.filter((p) => p.level === "error").length;
    const dirty = draftDirty();
    const stepOpts = d.steps.map((s) => [s.id, t(s.label) + " (" + t(D.stepTypes[s.type]) + ")"]);
    let props = `<p class="sb-empty">${T("Tap a step in the diagram to see and change its properties.", "点流程图里的一个步骤，查看并修改它的属性。")}</p>`;
    if (step) {
      const outs = d.transitions.filter((x) => x.from === step.id), ins = d.transitions.filter((x) => x.to === step.id);
      const rows = [];
      rows.push(`<label>${T("Name", "名称")}${inp("stepLabel", t(step.label), { dom: "sb-step-name" })}</label>`);
      if (step.type === "service") rows.push(`<label>${T("Service to invoke", "要调用的服务")}${sel("stepProp", [["", T("(none)", "（无）")]].concat(Object.keys(D.services).map((n) => [n, n])), step.service || "", { arg: "service" })}</label>`);
      if (step.type === "rule") rows.push(`<label>${T("Rule set", "规则集")}${sel("stepProp", [["", T("(none)", "（无）")]].concat(Object.keys(S.rules).map((n) => [n, n])), step.rule || "", { arg: "rule" })}</label>`);
      if (step.type === "user") {
        rows.push(`<label>${T("Assigned to role", "分配给角色")}${sel("stepProp", [["", T("(none)", "（无）")]].concat(Object.keys(D.roles).map((n) => [n, t(D.roles[n])])), step.role || "", { arg: "role" })}</label>`);
        rows.push(`<label>${T("Task expires after (hours, 0 = never)", "任务多久后过期（小时，0 = 永不）")}${inp("stepProp", step.expireHours || 0, { arg: "expireHours", type: "number", inputmode: "numeric", dom: "sb-step-expire" })}</label>`);
        rows.push(`<label>${T("Priority", "优先级")}${sel("stepProp", ["none", "low", "medium", "high", "critical"].map((p) => [p, p]), step.priority || "none", { arg: "priority" })}</label>`);
      }
      if (ins.length > 1 && (step.type === "xor" || step.type === "and")) rows.push(`<label>${T("Join type", "Join 类型")}<input value="${step.type === "and" ? T("AND (a parallel gateway waits for all inbound paths)", "AND（并行网关要等所有进入的路径）") : T("OR (an exclusive gateway does not wait for all)", "OR（排他网关不要求全部到达）")}" disabled></label>`);
      else if (ins.length > 1) rows.push(`<label>${T("Join type", "Join 类型")}${sel("stepProp", [["OR", T("OR: run when any input is true", "OR：任一输入为真就运行")], ["AND", T("AND: run only when every input is true", "AND：所有输入为真才运行")]], step.join || "OR", { arg: "join" })}</label>`);
      const canResub = step.type === "service" || step.type === "rule";
      props = `<div class="sb-form">${rows.join("")}</div>
        ${canResub ? `<label class="sb-check"><input type="checkbox" data-chg="stepFlag" data-arg="resubmit"${step.resubmit ? " checked" : ""}> <span>${T("Enable this step for resubmission (a completed instance can then be run again from here)", "允许从这一步重新提交（已完成的实例可以从这里再跑一次）")}</span></label>` : ""}
        <h3>${T("Outgoing transitions", "离开的连线")}</h3>
        ${outs.length ? `<div class="table-wrap"><table class="sb-table"><thead><tr><th>${T("To", "去往")}</th><th>${T("If Condition", "If Condition（条件）")}</th><th></th></tr></thead><tbody>${outs.map((x) => `<tr>
          <td>${sel("txTo", stepOpts.filter((o) => o[0] !== step.id), x.to, { id: x.id, label: T("Target step", "目标步骤") })}</td>
          <td>${`<label class="sb-check"><input type="checkbox" data-chg="txElse" data-id="${esc(x.id)}"${x.else ? " checked" : ""}> <span>Default</span></label>
            ${x.else ? "" : `<div class="sb-row">${sel("txField", [["", T("(no condition)", "（无条件）")]].concat(D.fields.map((f) => [f, f])), (x.cond && x.cond.field) || "", { id: x.id, label: T("Field", "字段") })}${sel("txOp", X.OPS.map((o) => [o, o]), (x.cond && x.cond.op) || "=", { id: x.id, label: T("Operator", "运算符") })}${inp("txValue", (x.cond && x.cond.value) || "", { id: x.id, size: 6, label: T("Value", "值") })}</div>`}`}</td>
          <td>${btn("txDel", T("Delete", "删除"), { id: x.id })}</td></tr>`).join("")}</tbody></table></div>` : `<p class="sb-empty">${T("None.", "没有。")}</p>`}
        <div class="sb-row">
          <label>${T("Add a transition to", "新增连线，去往")}${sel("noop", stepOpts.filter((o) => o[0] !== step.id), "", { dom: "sb-tx-new-to" })}</label>
          ${btn("txAdd", T("Add transition", "新增连线"))}
        </div>
        <div class="sb-row">
          <label>${T("Insert a new step after this one", "在这一步后面插入新步骤")}${sel("noop", ["service", "rule", "user", "xor", "and", "end"].map((k) => [k, t(D.stepTypes[k])]), "service", { dom: "sb-step-new-type" })}</label>
          ${btn("stepAdd", T("Insert step", "插入步骤"), { dom: "sb-step-add" })}
          ${step.type === "start" ? "" : btn("stepDel", T("Delete this step", "删除这一步"))}
        </div>`;
    }
    const versions = Object.keys(m.versions);
    return `<article class="card">${path(["Designer", T("Process Development", "Process Development"), d.id])}
      <h2>${esc(t(d.name))} <span class="sb-status ${dirty ? "hold" : "ok"}" id="sb-draft-state">${dirty ? T("draft has changes that are not built", "草稿有尚未生成的修改") : T("same as version ", "与服务器上的版本 ") + esc(d.version) + T(" on the server", " 一致")}</span></h2>
      <p>${T("This is the developer's working copy. Nothing you change here reaches the server until you build and upload it.", "这是开发人员的工作副本。在生成并上传之前，这里的任何修改都不会到服务器。")} <span class="sources">${T("Tap a step to change it.", "点一个步骤可以修改它。")}</span></p>
      ${diagram(d, { sel: ui.step, act: "selStep" })}
      <div class="sb-split"><div>
        <h3>${step ? esc(t(D.stepTypes[step.type]) + ": " + t(step.label)) : T("Step properties", "步骤属性")}</h3>${props}
      </div><div>
        <h3>${T("Process properties", "流程属性")}</h3>
        <div class="sb-form">
          <label>${T("Version", "Version（版本）")}${inp("defVersion", d.version, { dom: "sb-def-version" })}</label>
          <label>${T("Minimum logging level", "最低日志级别")}${sel("defLogging", X.LEVELS.map((l) => [l.n, l.n + " - " + l.name]), d.logging, { dom: "sb-def-logging" })}</label>
        </div>
        <p class="sources">${T("Quality of service (Properties › Advanced › Run Time)", "服务质量（Properties › Advanced › Run Time）")}</p>
        <label class="sb-check"><input type="checkbox" data-chg="qos" data-arg="optimizeLocally"${d.qos.optimizeLocally ? " checked" : ""}> <span><strong>Optimize Locally</strong>: ${T("run neighbouring steps on the same server without publishing a transition document.", "相邻步骤在同一台服务器上运行，不发布 transition document。")}</span></label>
        <label class="sb-check"><input type="checkbox" data-chg="qos" data-arg="expressPipeline"${d.qos.expressPipeline ? " checked" : ""}> <span><strong>Express Pipeline</strong>: ${T("send a reduced data set between steps. (No visible effect in this sandbox.)", "步骤之间只传精简后的数据。（在沙盒里看不出效果。）")}</span></label>
        <label class="sb-check"><input type="checkbox" data-chg="qos" data-arg="volatileTransition"${d.qos.volatileTransition ? " checked" : ""}> <span><strong>Volatile Transition Documents</strong>: ${T("keep transition documents in memory. Faster, less safe.", "transition document 只放在内存里。更快，但不那么安全。")}</span></label>
        <label class="sb-check"><input type="checkbox" id="sb-qos-tracking" data-chg="qos" data-arg="volatileTracking"${d.qos.volatileTracking ? " checked" : ""}> <span><strong>Volatile Tracking</strong>: ${T("keep process status in memory only. Faster, but a restart loses running instances.", "流程状态只放在内存里。更快，但重启会丢失运行中的实例。")}</span></label>
        <p class="sb-row">${btn("build", "Build and upload for execution", { primary: true, dom: "sb-build" })} ${btn("discard", T("Discard draft changes", "放弃草稿修改"), { disabled: !dirty })}</p>
        <h3>${T("Problems", "Problems（问题）")}</h3>
        <div class="sb-problems${errs ? "" : " clean"}" id="sb-problems">${problems.length ? `<ul>${problems.map((p) => `<li>${p.level === "error" ? "⛔ " + T("Error", "错误") : "⚠️ " + T("Warning", "警告")}: ${esc(t(p.msg))}${p.stepId ? " " + btn("selStep", T("Show", "定位"), { id: p.stepId }) : ""}</li>`).join("")}</ul>` : `<p>${T("No problems. The model can be built.", "没有问题。模型可以生成。")}</p>`}</div>
        <h3>${T("Versions on the server", "服务器上的版本")}</h3>
        <ul id="sb-versions">${versions.map((v) => `<li>${T("Version", "版本")} <strong>${esc(v)}</strong>, ${T("built", "生成于")} ${fmt(m.versions[v].builtAt)} ${m.enabled === v ? `<span class="sb-status ok">${T("enabled for execution", "已启用执行")}</span>` : `<span class="sb-status">${T("not enabled", "未启用")}</span>`}</li>`).join("")}</ul>
      </div></div>
      ${real("designer")}</article>`;
  }

  // ---------- My Inbox ----------
  function vInbox() {
    const list = E.inbox(S, S.user), task = ui.task ? E.taskById(S, ui.task) : null;
    let detail = "";
    if (task) {
      const mine = task.acceptedBy === S.user, active = task.status === "Active", assigned = task.assignedTo.indexOf(S.user) >= 0;
      const f = ui.taskForm || { approved: "true", comment: "" };
      detail = `<article class="card" id="sb-task-detail"><p>${btn("closeTask", "← " + T("My Inbox", "My Inbox"))}</p>
        <h2>${esc(task.id)} · ${esc(t(task.name))} ${chip(task.status)}</h2>
        <p>${T("Process instance", "流程实例")} ${btn("openInst", esc(task.instId), { id: task.instId })} · ${T("assigned to", "分配给")} ${esc(task.assignedTo.map((u) => E.userById[u].name).join(", "))} (${esc(t(D.roles[task.role]) || task.role)}) · ${task.acceptedBy ? T("accepted by ", "接受人：") + esc(E.userById[task.acceptedBy].name) : T("not accepted yet", "尚未有人接受")}${task.expires ? " · " + T("expires ", "过期时间：") + fmt(task.expires) : ""}</p>
        <h3>Data View</h3>${kv(task.data)}
        ${active && assigned ? `<h3>${T("Actions", "操作")}</h3>
          <p class="sb-row">${mine ? btn("release", "Release", { id: task.id, dom: "sb-release" }) : btn("accept", "Accept", { id: task.id, primary: true, dom: "sb-accept" })}
            <label>${T("Delegate to", "委派给")}${sel("noop", D.users.filter((u) => u.id !== S.user).map((u) => [u.id, u.name + " (" + t(u.title) + ")"]), "", { dom: "sb-delegate-to" })}</label>${btn("delegate", "Delegate", { id: task.id })}</p>
          <div class="sb-form"><label>${T("Decision", "决定")}${sel("taskForm", [["true", T("Approve", "批准")], ["false", T("Reject", "拒绝")]], f.approved, { arg: "approved", dom: "sb-decision" })}</label>
            <label>${T("Comment", "备注")}${inp("taskForm", f.comment, { arg: "comment" })}</label></div>
          <p class="sb-row">${btn("submitTask", "Submit", { id: task.id, dom: "sb-submit-task" })} ${btn("complete", "Complete", { id: task.id, primary: mine, dom: "sb-complete" })} ${mine ? "" : `<span class="sources">${T("Accept the task before you work on it.", "处理任务前请先 Accept。")}</span>`}</p>` : `<p class="sb-empty">${active ? T("This task is not assigned to you, so you can only look.", "这个任务没有分配给你，只能查看。") : T("This task is closed.", "这个任务已结束。")}</p>`}
        <h3>Audit View</h3>
        <table class="sb-table"><thead><tr><th>${T("When", "时间")}</th><th>${T("Who", "谁")}</th><th>${T("Operation", "操作")}</th></tr></thead><tbody>${task.audit.map((a) => `<tr><td>${fmt(a.at)}</td><td>${esc(a.by)}</td><td>${esc(a.op)}${a.detail ? " (" + esc(a.detail) + ")" : ""}</td></tr>`).join("")}</tbody></table>
      </article>`;
    }
    const row = (k) => `<tr><td>${btn("openTask", esc(k.id), { id: k.id })}</td><td>${esc(t(k.name))}<br><span class="sources">${esc((k.data.item || "") + " · " + (k.data.amount != null ? k.data.amount : ""))}</span></td><td>${chip(k.status)}</td><td>${k.acceptedBy ? esc(E.userById[k.acceptedBy].name) : "—"}</td><td>${fmt(k.created)}</td></tr>`;
    const head = `<thead><tr><th>Task ID</th><th>${T("Name", "名称")}</th><th>${T("Status", "状态")}</th><th>${T("Accepted", "Accepted（接受人）")}</th><th>${T("Created", "创建时间")}</th></tr></thead>`;
    return (detail || "") + `<article class="card"${detail ? " hidden" : ""}>${path(["My webMethods", "Navigate", "Applications", "Monitoring", "Business", "Tasks", "My Inbox"])}
      <h2>${T("My Inbox: ", "My Inbox：")}${esc(me().name)}</h2>
      <p>${T("Tasks that are Active and assigned to you, directly or through one of your roles. A task that a colleague has accepted stays in the list, marked with who accepted it. Open a task by its Task ID.", "状态为 Active、并且直接或通过角色分配给你的任务。同事接受了的任务仍在列表里，并标出是谁接受的。点 Task ID 打开任务。")}</p>
      ${list.length ? `<div class="table-wrap"><table class="sb-table" id="sb-inbox-table">${head}<tbody>${list.map(row).join("")}</tbody></table></div>`
      : `<p class="sb-empty" id="sb-inbox-empty">${T("No tasks for ", "没有分配给 ")}${esc(me().name)}${T(". Roles: ", " 的任务。角色：")}${esc(me().roles.map((r) => t(D.roles[r])).join(", "))}.</p>`}
      <details><summary>${T("Task List Management: every task, any status", "Task List Management：所有任务，任意状态")}</summary>
      ${S.tasks.length ? `<div class="table-wrap"><table class="sb-table">${head}<tbody>${S.tasks.slice(0, 30).map(row).join("")}</tbody></table></div>` : `<p class="sb-empty">${T("No tasks yet.", "还没有任务。")}</p>`}</details>
      ${real("inbox")}</article>`;
  }

  // ---------- Monitor ----------
  function vMonitor() {
    const tabs = `<div class="sb-tabs" role="tablist">${[["instances", "Process Instances"], ["models", "Business Processes"]].map((p) => `<button type="button" role="tab" aria-selected="${ui.monTab === p[0]}" class="${ui.monTab === p[0] ? "on" : ""}" data-act="monTab" data-arg="${p[0]}" id="sb-montab-${p[0]}">${p[1]}</button>`).join("")}</div>`;
    if (ui.monTab === "models") {
      const m = model(), versions = Object.keys(m.versions);
      return `<article class="card">${path(["My webMethods", "Navigate", "Applications", "Administration", "Business", "Business Processes"])}<h2>Business Processes</h2>${tabs}
        <p>${T("Every version of a model that was built and uploaded for execution. At most one version of a model is enabled at a time; only that version starts new instances.", "每个已生成并上传供执行的模型版本。一个模型同一时间最多启用一个版本；只有这个版本会启动新实例。")}</p>
        <div class="table-wrap"><table class="sb-table" id="sb-models"><thead><tr><th>Process Name</th><th>Model Version</th><th>Execution Enabled</th><th>Logging Level</th><th>Used</th><th>Total Instances</th><th>Date Deployed</th></tr></thead><tbody>
        ${versions.map((v) => { const def = S.defs[m.versions[v].defKey], on = m.enabled === v, n = S.instances.filter((i) => i.version === v).length; return `<tr><td>${esc(t(def.name))}</td><td>${esc(v)}</td>
          <td>${on ? '<span class="sb-status ok">Yes</span>' : '<span class="sb-status">No</span>'} ${on ? btn("disable", T("Disable", "停用"), { id: v, dom: "sb-disable" }) : btn("enable", T("Enable", "启用"), { id: v, dom: "sb-enable-" + v })}</td>
          <td>${sel("logLevel", X.LEVELS.map((l) => [l.n, l.n + " - " + l.name]), def.level, { id: v, dom: "sb-loglevel-" + v, label: "Logging Level" })}<br><span class="sources">${T("minimum set in Designer: ", "Designer 里设的下限：")}${def.logging}</span></td>
          <td>${m.versions[v].used ? "Yes" : "No"}</td><td>${n}</td><td>${fmt(m.versions[v].builtAt)}</td></tr>`; }).join("")}
        </tbody></table></div>${real("models")}</article>`;
    }
    const inst = ui.inst ? E.instById(S, ui.inst) : null;
    if (inst) return vInstance(inst, tabs);
    const views = S.instances.map((i) => ({ i, v: E.view(S, i) }));
    const shown = views.filter((x) => x.v.visible && (!ui.filter || x.i.status === ui.filter)), hidden = views.filter((x) => !x.v.visible).length;
    return `<article class="card">${path(["My webMethods", "Navigate", "Applications", "Monitoring", "Business", "Process Instances"])}<h2>Process Instances</h2>${tabs}
      <div class="sb-row"><label>${T("Status", "状态")}${sel("filter", [["", T("All", "全部")]].concat(Object.keys(X.ST).map((k) => [X.ST[k], X.ST[k]])), ui.filter, { dom: "sb-filter" })}</label></div>
      ${shown.length ? `<div class="table-wrap"><table class="sb-table" id="sb-instances"><thead><tr><th>${T("Instance", "实例")}</th><th>${T("Process", "流程")}</th><th>${T("Status", "状态")}</th><th>${T("Started", "开始时间")}</th><th>${T("Request", "申请")}</th></tr></thead><tbody>
        ${shown.map((x) => `<tr><td>${btn("openInst", esc(x.i.id), { id: x.i.id })}</td><td>${esc(t(E.defOf(S, x.i).name))} v${esc(x.i.version)}</td><td>${chip(x.i.status)}${x.v.stale ? ` <span title="${T("The status shown is the last one logged; the engine no longer knows this instance.", "显示的是最后一次记录的状态；引擎已经不认识这个实例了。")}">⚠️</span>` : ""}</td><td>${fmt(x.i.started)}</td><td>${esc((x.i.pipeline.item || "") + " · " + (x.i.pipeline.amount != null ? x.i.pipeline.amount : ""))}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="sb-empty" id="sb-instances-empty">${T("No process instances to show.", "没有可显示的流程实例。")}</p>`}
      ${hidden ? `<p class="callout" id="sb-hidden-note">${hidden} ${T("instance(s) ran at a logging level that records nothing Monitor can show (1 - None, or 2 - Errors only when no step failed).", "个实例运行时的日志级别没有留下 Monitor 能显示的记录（1 - None，或 2 - Errors only 且没有步骤失败）。")}</p>` : ""}
      ${real("monitor")}</article>`;
  }
  function vInstance(inst, tabs) {
    const def = E.defOf(S, inst), v = E.view(S, inst), level = X.LEVELS[v.level - 1];
    if (!v.visible) return `<article class="card">${tabs}<p>${btn("closeInst", "← Process Instances")}</p><h2>${T("Instance", "实例")} ${esc(inst.id)}</h2><p class="callout">${T("This instance ran at logging level", "这个实例运行时的日志级别是")} <strong>${v.level} - ${level.name}</strong>. ${T("Nothing was logged for it, so Monitor cannot show it.", "没有为它写任何日志，所以 Monitor 无法显示。")}</p></article>`;
    const can = E.resubmittable(S, inst), full = v.full, live = X.running(inst) || inst.status === "Suspended";
    const rows = v.rows.map((r, n) => `<tr><td>${esc(stepName(def, r.stepId))}</td><td>${chip(r.status)}</td><td>${r.iteration}</td><td>${fmt(r.started)}</td><td>${r.error ? `<span style="color:var(--danger)">${esc(r.error)}</span> ` : esc(r.note || "")}${r.status === "Unsatisfied Join" ? "" : " " + btn("pipe", ui.showPipe[n] ? T("Hide pipeline", "隐藏 pipeline") : "Pipeline", { arg: n })}${ui.showPipe[n] ? pre(r.pipeline) : ""}</td></tr>`).join("");
    const resubStep = can.indexOf(ui.resubStep) >= 0 ? ui.resubStep : can[0];
    const srcRow = resubStep ? E.lastRow(inst, resubStep) : null;
    let resub;
    if (inst.lost) resub = `<p class="callout">${T("The Process Engine lost this instance's status in a restart (Volatile Tracking was on). The status below is only the last one that was logged. It will not continue and cannot be resubmitted.", "Process Engine 在重启时丢失了这个实例的状态（开启了 Volatile Tracking）。下面显示的只是最后一次记录的状态。它不会继续运行，也不能重新提交。")}</p>`;
    else if (can.length) resub = `<div class="sb-form"><label>${T("Resubmit from step", "从哪一步重新提交")}${sel("resubStep", can.map((id) => [id, stepName(def, id)]), resubStep, { dom: "sb-resub-step" })}</label>
        <label class="wide">${T("Edit Pipeline: the logged pipeline of that step (changing it needs the Modify and Resubmit privilege)", "Edit Pipeline：该步骤记录下来的 pipeline（修改它需要 Modify and Resubmit 权限）")}<textarea id="sb-resub-pipe" spellcheck="false">${esc(JSON.stringify(srcRow.pipeline, null, 2))}</textarea></label></div>
        <p>${btn("resubmit", "Resubmit", { primary: true, dom: "sb-resubmit" })}</p>`;
    else resub = `<p class="sb-empty" id="sb-resub-none">${live ? T("This sandbox resubmits only Failed and Completed instances.", "沙盒只支持重新提交 Failed 和 Completed 的实例。")
      : inst.status === "Stopped" ? T("A stopped instance stays stopped.", "已停止的实例不会再运行。")
      : !full ? T("Resubmission needs the input pipeline of the step. At this logging level only a failed step's pipeline is logged, and no step of this instance failed.", "重新提交需要步骤的输入 pipeline。这个日志级别只记录失败步骤的 pipeline，而这个实例没有失败的步骤。")
      : T("No step of this instance was enabled for resubmission.", "这个实例没有任何步骤允许重新提交。")}</p>`;
    return `<article class="card" id="sb-inst-detail">${path(["My webMethods", "Navigate", "Applications", "Monitoring", "Business", "Process Instances", "Process Instance Detail"])}
      ${tabs}<p>${btn("closeInst", "← Process Instances", { dom: "sb-inst-back" })}</p>
      <h2>${T("Instance", "实例")} ${esc(inst.id)} <span id="sb-inst-status">${chip(inst.status)}</span></h2>
      <h3>Process Instance Information</h3>
      <p>Process: ${esc(t(def.name))} · Model Version: ${esc(inst.version)} · Start Date/Time: ${fmt(inst.started)} · Last Updated: ${fmt(inst.updated || inst.started)} · Instance Iteration: ${inst.iteration} · ${T("logging level", "日志级别")}: ${v.level} - ${level.name}</p>
      ${inst.error ? `<p class="callout" id="sb-inst-error" style="border-color:var(--danger);background:#fff1f1"><strong>${T("Step error at", "出错步骤：")} ${esc(stepName(def, inst.error.stepId))}:</strong> ${esc(inst.error.message)}</p>` : ""}
      <p class="sb-row">${btn("suspend", "Suspend", { disabled: !X.running(inst) || inst.lost, dom: "sb-suspend" })}${btn("resume", "Resume", { disabled: inst.status !== "Suspended" || inst.lost, dom: "sb-resume" })}${btn("stop", "Stop", { disabled: !live || inst.lost, dom: "sb-stop" })}</p>
      <h3>Process Diagram</h3>
      ${full ? diagram(def, { inst }) + `<p class="sb-legend"><span><i style="background:#defbe6;border-color:var(--success)"></i>${T("completed", "已完成")}</span><span><i style="background:var(--primary-light);border-color:var(--primary)"></i>${T("waiting", "等待中")}</span><span><i style="background:#fff1f1;border-color:var(--danger)"></i>${T("failed", "失败")}</span><span><i style="background:#f4f4f4;border-color:#c6c6c6;border-style:dashed"></i>${T("not taken (dead path)", "没走到（dead path）")}</span></p>`
      : `<p class="callout" id="sb-nosteps">${T("At logging level", "日志级别为")} <strong>${v.level} - ${level.name}</strong> ${T("Monitor has the instance's status but not the status of every step, so it cannot draw the path the instance took.", "时，Monitor 只有实例的状态，没有每一步的状态，所以画不出实例走过的路径。")}</p>`}
      <h3>Step Summary</h3>
      ${rows ? `<div class="table-wrap"><table class="sb-table" id="sb-steps"><thead><tr><th>Step Name</th><th>Status</th><th>Step Iteration</th><th>Start Date/Time</th><th>Detail</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="sb-empty">${T("No step information was logged at this level.", "这个级别没有记录步骤信息。")}</p>`}
      ${inst.actions.length ? `<h3>Control Actions</h3><div class="table-wrap"><table class="sb-table" id="sb-actions"><thead><tr><th>Date/Time</th><th>Action</th><th>Instance Iteration</th><th>Step Name</th><th>User</th></tr></thead><tbody>${inst.actions.map((a) => `<tr><td>${fmt(a.at)}</td><td>${esc(a.action)}</td><td>${a.iteration}</td><td>${a.stepId ? esc(stepName(def, a.stepId)) : "—"}</td><td>${esc(a.user)}</td></tr>`).join("")}</tbody></table></div>` : ""}
      <h3>${T("Resubmit", "重新提交")}</h3>${resub}
      ${real("monitor")}</article>`;
  }

  // ---------- Rules ----------
  function vRules() {
    const r = S.rules[RULE], tb = r.draft, dirty = E.ruleDirty(S, RULE);
    const cell = (i, c) => { const w = tb.rows[i].when[c.field] || { op: "=", value: "" }; return `<td><div class="sb-row" style="margin:0;flex-wrap:nowrap">${sel("ruleOp", (c.type === "boolean" ? ["=", "!="] : X.OPS).map((o) => [o, o]), w.op, { id: i, arg: c.field, label: T("Operator", "运算符") })}${c.type === "boolean" ? sel("ruleVal", [["", T("(any)", "（任意）")], ["true", "true"], ["false", "false"]], w.value, { id: i, arg: c.field, label: c.field }) : inp("ruleVal", w.value, { id: i, arg: c.field, size: 5, inputmode: "decimal", label: c.field, dom: "sb-rule-" + i + "-" + c.field })}</div></td>`; };
    return `<article class="card">${path(["My webMethods", "Business Rules", tb.project, t(tb.name)])}
      <h2>${T("Decision table: ", "决策表：")}${esc(t(tb.name))} <span class="sb-status ${dirty ? "hold" : "ok"}" id="sb-rule-state">${dirty ? T("changed, not deployed", "已修改，未部署") : T("deployed", "已部署")}</span></h2>
      <p>${T("Each row is one rule. A rule applies when every condition (IF) in its row is true; in this sandbox an empty cell means \"any value\". Every rule that applies fires, from top to bottom, so write rules that do not contradict each other.",
        "每一行是一条规则。一行里的所有条件（IF）都成立，这条规则才适用；在沙盒里，空单元格表示“任意值”。所有适用的规则从上到下依次触发，所以写规则时不要让它们互相矛盾。")}</p>
      <div class="table-wrap"><table class="sb-table" id="sb-rule-table"><thead><tr><th>#</th><th>In Effect</th>${tb.conditions.map((c) => `<th>IF ${esc(t(c.label))}</th>`).join("")}${tb.results.map((c) => `<th>THEN ${esc(t(c.label))}</th>`).join("")}<th></th></tr></thead><tbody>
      ${tb.rows.map((row, i) => `<tr><td>${i + 1}</td><td>${sel("ruleEffect", [["1", "Always in effect"], ["0", "Never in effect"]], row.inEffect ? "1" : "0", { id: i, label: "In Effect" })}</td>${tb.conditions.map((c) => cell(i, c)).join("")}${tb.results.map((c) => `<td>${sel("ruleThen", c.options.map((o) => [o, o]), row.then[c.field], { id: i, arg: c.field, label: c.field })}</td>`).join("")}
        <td>${btn("ruleUp", "↑", { id: i, disabled: i === 0 })}${btn("ruleDown", "↓", { id: i, disabled: i === tb.rows.length - 1 })}${btn("ruleDel", T("Delete", "删除"), { id: i })}</td></tr>`).join("")}
      </tbody></table></div>
      <p class="sb-row">${btn("ruleAdd", T("Add rule", "新增规则"))} ${btn("ruleDeploy", "Hot Deploy", { primary: true, dom: "sb-hot-deploy" })} ${btn("ruleRevert", T("Discard changes", "放弃修改"), { disabled: !dirty })}</p>
      <p class="sources" id="sb-rule-deployed">${T("On the Rules Engine now: deployment ", "Rules Engine 上现在是：第 ")}${r.deploys}${T(", made ", " 次部署，时间 ")}${fmt(r.deployedAt)}. ${dirty ? T("Rule tasks keep using it until you Hot Deploy.", "在你 Hot Deploy 之前，规则任务一直用它。") : ""}</p>
      <h3>${T("Test the table before you deploy", "部署前先测试这张表")}</h3>
      <div class="sb-row"><label>amount${inp("testVal", ui.test.amount, { arg: "amount", size: 7, inputmode: "decimal", dom: "sb-test-amount" })}</label><label>budgetOk${sel("testVal", [["true", "true"], ["false", "false"]], ui.test.budgetOk, { arg: "budgetOk" })}</label>${btn("ruleTest", T("Run test", "运行测试"), { dom: "sb-rule-test" })}</div>
      ${ui.testResult ? `<p class="callout ok" id="sb-test-result">${T("Rules fired: ", "触发的规则：")}<strong>${ui.testResult.fired.join(", ") || T("none", "无")}</strong> · ${T("result: ", "结果：")}<code>${esc(JSON.stringify(ui.testResult.outputs))}</code> <span class="sources">(${T("tested against your draft", "测试的是你的草稿")})</span></p>` : ""}
      ${real("rules")}</article>`;
  }

  // ---------- Server ----------
  function vServer() {
    return `<article class="card">${path(["Integration Server Administrator"])}<h2>${T("Server", "服务器")}</h2>
      <p>${T("One Integration Server runs the Process Engine and the Rules Engine. Here you can break a service, restart the server and read the log.", "一台 Integration Server 上运行着 Process Engine 和 Rules Engine。在这里可以让某个服务出故障、重启服务器、查看日志。")}</p>
      <h3>${T("Services", "服务")}</h3>
      <div class="table-wrap"><table class="sb-table" id="sb-services"><thead><tr><th>${T("Service", "服务")}</th><th>${T("Calls", "调用次数")}</th><th>${T("State", "状态")}</th><th></th></tr></thead><tbody>
      ${Object.keys(D.services).map((n) => { const f = S.services[n]; return `<tr><td><code>${esc(n)}</code><br><span class="sources">${esc(t(D.services[n].desc))}</span></td><td>${f.calls}</td><td>${f.fail ? chip("Failed").replace("Failed", T("Failing", "故障中")) : chip("Completed").replace("Completed", T("Working", "正常"))}</td><td>${btn("svcFail", f.fail ? T("Make it work again", "恢复正常") : T("Make it fail", "让它失败"), { id: n, dom: "sb-svc-" + n.replace(/[^a-z]/gi, "-") })}</td></tr>`; }).join("")}
      </tbody></table></div>
      <p class="sb-row">${btn("restart", T("Restart server", "重启服务器"), { primary: true, dom: "sb-restart" })} <span class="sources">${T("Restarts so far: ", "已重启次数：")}${S.restarts}</span></p>
      <h3>${T("Server log", "服务器日志")}</h3>
      <ul class="sources" id="sb-log">${S.log.slice(0, 25).map((l) => `<li><span class="sb-status ${l.level === "error" ? "bad" : l.level === "warn" ? "hold" : ""}">${l.level}</span> ${fmt(l.at)} · ${esc(t(l.msg))}</li>`).join("")}</ul>
      <h3>${T("Start again", "重新开始")}</h3>
      <p>${ui.confirmReset ? `<strong>${T("This deletes every instance, task and change in this sandbox, and your mission progress.", "这会删除沙盒里的所有实例、任务和修改，以及你的任务进度。")}</strong> ${btn("resetYes", T("Yes, reset everything", "是的，全部重置"), { primary: true, dom: "sb-reset-yes" })} ${btn("resetNo", T("Cancel", "取消"))}` : btn("reset", T("Reset sandbox", "重置沙盒"), { dom: "sb-reset" })}</p>
      ${real("server")}</article>`;
  }

  // ---------- actions ----------
  const APPS = [["missions", T("Missions", "任务")], ["request", "Request"], ["designer", "Designer"], ["inbox", "My Inbox"], ["monitor", "Monitor"], ["rules", "Rules"], ["server", "Server"]];
  const VIEWS = { missions: vMissions, request: vRequest, designer: vDesigner, inbox: vInbox, monitor: vMonitor, rules: vRules, server: vServer };
  const val = (id) => { const el = $(id); return el ? el.value : ""; };
  const selStep = () => draft().steps.find((s) => s.id === ui.step);
  const txById = (id) => draft().transitions.find((x) => x.id === id);
  const nextId = (list, prefix) => prefix + (list.reduce((m, o) => { const k = new RegExp("^" + prefix + "(\\d+)$").exec(o.id); return k ? Math.max(m, Number(k[1])) : m; }, 0) + 1);
  const touched = () => { ui.problems = null; };
  function open(app) { ui.app = app; ui.toTop = true; try { history.replaceState(null, "", "#" + app); } catch (e) { /* file: pages */ } }
  function ruleEdit(fn) { if (!needs("rules.edit")) return; fn(S.rules[RULE].draft); ui.testResult = null; }

  const ACT = {
    go(el) { if (el.dataset.id && E.userById[el.dataset.id]) switchUser(el.dataset.id); open(el.dataset.arg); },
    switchUser(el) { switchUser(el.dataset.id); toast(esc(T("You are now signed in as ", "你现在以这个身份登录：") + me().name + " (" + t(me().title) + ")")); },
    closeToast() { ui.toast = null; },
    submit() {
      const doc = {};
      D.docFields.forEach((f) => { const v = val("sb-doc-" + f.field); doc[f.field] = f.type === "number" ? (v === "" || isNaN(Number(v)) ? 0 : Number(v)) : v; });
      ui.doc = doc;
      const r = E.publish(S, MODEL, doc, S.user);
      ui.lastRequest = { ok: r.ok, id: r.id || null };
    },
    openInst(el) { open("monitor"); ui.monTab = "instances"; ui.inst = el.dataset.id; ui.showPipe = {}; ui.resubStep = null; },
    closeInst() { ui.inst = null; ui.toTop = true; },
    monTab(el) { ui.monTab = el.dataset.arg; ui.inst = null; },
    pipe(el) { ui.showPipe[el.dataset.arg] = !ui.showPipe[el.dataset.arg]; },
    suspend() { report(E.suspend(S, ui.inst, S.user), esc(T("Instance suspended: its execution is paused until you resume it.", "实例已挂起：在你恢复之前，它暂停执行。")), "monitor.control"); },
    resume() { report(E.resume(S, ui.inst, S.user), esc(T("Instance resumed. Its status now reads Resumed, which is a running status.", "实例已恢复。状态现在显示 Resumed，这也是一种运行中的状态。")), "monitor.control"); },
    stop() { report(E.stop(S, ui.inst, S.user), esc(T("Instance stopped. A stopped instance cannot be resumed; its open tasks were canceled.", "实例已停止。停止的实例不能恢复；它未完成的任务已被取消。")), "monitor.control"); },
    resubmit() {
      const inst = E.instById(S, ui.inst), stepId = val("sb-resub-step"), row = E.lastRow(inst, stepId);
      let edited;
      try { edited = JSON.parse(val("sb-resub-pipe")); } catch (e) { toast(esc(T("The pipeline is not valid JSON: ", "pipeline 不是合法的 JSON：") + e.message), true); return; }
      const same = JSON.stringify(edited) === JSON.stringify(row.pipeline);
      const r = E.resubmit(S, ui.inst, stepId, same ? null : edited, S.user);
      report(r, esc(T("Resubmitted. The instance ran again from that step and is now ", "已重新提交。实例从那一步重新运行，当前状态：") + (r.ok ? inst.status : "")), "monitor.resubmit");
    },
    enable(el) { report(E.setEnabled(S, MODEL, el.dataset.id, S.user), esc(T("Version ", "版本 ") + el.dataset.id + T(" is enabled for execution. New instances use it; instances already running stay on their own version.", " 已启用执行。新实例使用它；已经在运行的实例仍用各自的版本。")), "admin.processes"); },
    disable() { report(E.setEnabled(S, MODEL, null, S.user), esc(T("No version is enabled. Documents that arrive now start nothing.", "没有任何版本启用。现在到达的文档不会启动任何实例。")), "admin.processes"); },
    selStep(el) { open("designer"); ui.step = ui.step === el.dataset.id && el.tagName !== "BUTTON" ? null : el.dataset.id; ui.toTop = false; },
    txDel(el) { const d = draft(); d.transitions = d.transitions.filter((x) => x.id !== el.dataset.id); touched(); },
    txAdd() { const d = draft(), to = val("sb-tx-new-to"); if (!to) return; d.transitions.push({ id: nextId(d.transitions, "t"), from: ui.step, to }); touched(); },
    stepAdd() {
      const d = draft(), s = selStep(), type = val("sb-step-new-type") || "service";
      const id = nextId(d.steps, "step"), kind = D.stepTypes[type];
      const step = { id, type, label: { en: "New " + kind.en.toLowerCase(), zh: "新" + kind.zh } };
      if (type === "user") { step.role = "Managers"; step.priority = "none"; }
      const outs = d.transitions.filter((x) => x.from === s.id);
      d.steps.splice(d.steps.indexOf(s) + 1, 0, step);
      if (outs.length === 1 && type !== "end") { const old = outs[0].to; outs[0].to = id; d.transitions.push({ id: nextId(d.transitions, "t"), from: id, to: old }); }
      else d.transitions.push({ id: nextId(d.transitions, "t"), from: s.id, to: id });
      ui.step = id; touched();
    },
    stepDel() {
      const d = draft(), s = selStep(), ins = d.transitions.filter((x) => x.to === s.id), outs = d.transitions.filter((x) => x.from === s.id);
      if (ins.length === 1 && outs.length === 1) { ins[0].to = outs[0].to; d.transitions = d.transitions.filter((x) => x !== outs[0]); }
      else d.transitions = d.transitions.filter((x) => x.from !== s.id && x.to !== s.id);
      d.steps = d.steps.filter((x) => x !== s); ui.step = null; touched();
    },
    build() {
      if (!needs("designer.build")) return;
      const r = E.buildAndUpload(S, MODEL, {});
      ui.problems = r.problems;
      if (!r.ok) { toast(esc(T("Build failed. Fix the errors listed under Problems, then build again.", "生成失败。请修正 Problems 里列出的错误，然后再生成。")), true); return; }
      if (r.enabled) toast(esc(T("Built and uploaded version ", "已生成并上传版本 ") + r.version + T(". This version was already enabled, so new instances use the new build. Instances already running keep the build they started with.", "。该版本之前已启用，新实例会使用新的生成结果。已经在运行的实例仍用它们启动时的那一版。")));
      else toast(esc(T("Built and uploaded version ", "已生成并上传版本 ") + r.version + T(". A build is not enabled automatically. Enable this version for execution now?", "。生成后不会自动启用。现在启用这个版本吗？")), false, null,
        btn("enableBuilt", T("Enable for execution", "启用执行"), { id: r.version, primary: true, dom: "sb-enable-built" }) + " " + btn("closeToast", T("Not now", "暂不启用")));
    },
    enableBuilt(el) { if (!needs("designer.build")) return; E.setEnabled(S, MODEL, el.dataset.id, null); toast(esc(T("Version ", "版本 ") + el.dataset.id + T(" is enabled for execution. The version that was enabled before is now disabled; instances already running stay on it.", " 已启用执行。之前启用的版本已停用；已经在运行的实例仍留在旧版本上。"))); },
    discard() { const m = model(), v = m.versions[String(draft().version).trim()] || m.versions[m.enabled] || m.versions[Object.keys(m.versions)[0]]; m.draft = X.clone(S.defs[v.defKey]); ui.step = null; touched(); },
    openTask(el) { open("inbox"); ui.task = el.dataset.id; ui.taskForm = { approved: "true", comment: "" }; },
    closeTask() { ui.task = null; ui.toTop = true; },
    accept(el) { report(E.accept(S, el.dataset.id, S.user), esc(T("Accepted. Only you can work on it now. Your colleagues still see it in their inboxes, marked as accepted by you.", "已接受。现在只有你能处理它。同事的收件箱里仍能看到它，并标明已被你接受。"))); },
    release(el) { report(E.release(S, el.dataset.id, S.user), esc(T("Released. Another user can accept the task now.", "已释放。现在别的用户可以接受这个任务了。"))); },
    submitTask(el) { const f = ui.taskForm || { approved: "true", comment: "" }; const data = { approved: f.approved === "true" }; if (f.comment) data.comment = f.comment; report(E.submit(S, el.dataset.id, S.user, data), esc(T("Submitted: the data is saved, and the task is still Active.", "已 Submit：数据已保存，任务仍是 Active。"))); },
    delegate(el) { const to = val("sb-delegate-to"); if (report(E.delegate(S, el.dataset.id, S.user, to), esc(T("Delegated to ", "已委派给 ") + E.userById[to].name + "."))) ui.task = null; },
    complete(el) {
      const f = ui.taskForm || { approved: "true", comment: "" };
      const data = { approved: f.approved === "true" }; if (f.comment) data.comment = f.comment;
      if (report(E.complete(S, el.dataset.id, S.user, data), esc(T("Task completed. It has left every inbox, and the process continued to the next step.", "任务已完成。它从所有收件箱里消失，流程继续到下一步。")))) ui.task = null;
    },
    ruleUp(el) { ruleEdit((tb) => { const i = Number(el.dataset.id); tb.rows.splice(i - 1, 0, tb.rows.splice(i, 1)[0]); }); },
    ruleDown(el) { ruleEdit((tb) => { const i = Number(el.dataset.id); tb.rows.splice(i + 1, 0, tb.rows.splice(i, 1)[0]); }); },
    ruleDel(el) { ruleEdit((tb) => { tb.rows.splice(Number(el.dataset.id), 1); }); },
    ruleAdd() { ruleEdit((tb) => { const when = {}; tb.conditions.forEach((c) => { when[c.field] = { op: "=", value: "" }; }); tb.rows.push({ inEffect: true, when, then: { route: "manager" } }); }); },
    ruleRevert() { ruleEdit(() => { S.rules[RULE].draft = X.clone(S.rules[RULE].deployed); }); },
    ruleDeploy() {
      if (!needs("rules.deploy")) return;
      const r = E.hotDeploy(S, RULE, S.user);
      toast(esc(T("Hot deployed (deployment ", "已热部署（第 ") + r.deploys + T("). The whole rule project went to the Rules Engine, with no build and no restart. In this sandbox the next rule task that runs uses the new table; instances that already passed the rule task keep their result.", " 次）。整个规则项目已发到 Rules Engine，不用重新生成，也不用重启。在沙盒里，下一个运行的规则任务就用新表；已经过了规则任务的实例保持原结果。")));
    },
    ruleTest() { ui.testResult = X.evalTable(S.rules[RULE].draft, { amount: X.coerce(ui.test.amount), budgetOk: ui.test.budgetOk === "true" }); },
    svcFail(el) { if (!needs("server.admin")) return; E.setServiceFail(S, el.dataset.id, !S.services[el.dataset.id].fail); },
    restart() {
      if (!needs("server.admin")) return;
      const r = E.restart(S);
      toast(esc(T("Server restarted. ", "服务器已重启。") + r.kept + T(" running instance(s) recovered", " 个运行中的实例已恢复") + (r.lost ? T("; ", "；") + r.lost + T(" lost (Volatile Tracking).", " 个丢失（Volatile Tracking）。") : ".")), r.lost > 0);
    },
    reset() { ui.confirmReset = true; },
    resetNo() { ui.confirmReset = false; },
    resetYes() { S = E.newState(); Object.assign(ui, { inst: null, task: null, step: null, problems: null, lastRequest: null, doc: null, showPipe: {}, testResult: null, confirmReset: false }); open("missions"); toast(esc(T("The sandbox is new again.", "沙盒已恢复到初始状态。"))); },
    hour() { const r = E.advance(S, X.HOUR); if (r.fired) toast(esc(r.fired + T(" task(s) expired. See the Server log.", " 个任务过期了。详见 Server 日志。"))); },
    day() { const r = E.advance(S, X.DAY); if (r.fired) toast(esc(r.fired + T(" task(s) expired. See the Server log.", " 个任务过期了。详见 Server 日志。"))); }
  };
  function switchUser(id) { S.user = id; ui.task = null; if (ui.doc) delete ui.doc.requester; }
  const cond = (x) => (x.cond = x.cond || { field: "", op: "=", value: "" });
  const CHG = {
    noop() { return false; },
    user(el) { switchUser(el.value); },
    doc(el) { ui.doc = ui.doc || {}; ui.doc[el.dataset.arg] = el.value; return false; },
    filter(el) { ui.filter = el.value; },
    resubStep(el) { ui.resubStep = el.value; },
    logLevel(el) { report(E.setLogging(S, MODEL, el.dataset.id, el.value, S.user), esc(T("Logging level changed. Instances that start from now on use it.", "日志级别已修改。此后启动的实例使用新级别。")), "admin.processes"); },
    stepLabel(el) { const s = selStep(); if (zh) s.label.zh = el.value; else { if (s.label.zh === s.label.en) s.label.zh = el.value; s.label.en = el.value; } touched(); },
    stepProp(el) { const s = selStep(), k = el.dataset.arg; s[k] = k === "expireHours" ? Math.max(0, Number(el.value) || 0) : el.value; if (s[k] === "" || s[k] === 0) delete s[k]; touched(); },
    stepFlag(el) { const s = selStep(); if (el.checked) s[el.dataset.arg] = true; else delete s[el.dataset.arg]; touched(); },
    txTo(el) { txById(el.dataset.id).to = el.value; touched(); },
    txElse(el) { const x = txById(el.dataset.id); if (el.checked) { x.else = true; delete x.cond; } else delete x.else; touched(); },
    txField(el) { const x = txById(el.dataset.id); if (el.value) cond(x).field = el.value; else delete x.cond; touched(); },
    txOp(el) { cond(txById(el.dataset.id)).op = el.value; touched(); },
    txValue(el) { cond(txById(el.dataset.id)).value = el.value; touched(); },
    defVersion(el) { draft().version = el.value; touched(); },
    defLogging(el) { draft().logging = Number(el.value); touched(); },
    qos(el) { draft().qos[el.dataset.arg] = el.checked; touched(); },
    taskForm(el) { ui.taskForm = ui.taskForm || { approved: "true", comment: "" }; ui.taskForm[el.dataset.arg] = el.value; return false; },
    ruleEffect(el) { ruleEdit((tb) => { tb.rows[Number(el.dataset.id)].inEffect = el.value === "1"; }); },
    ruleOp(el) { ruleEdit((tb) => { const r = tb.rows[Number(el.dataset.id)]; r.when[el.dataset.arg] = Object.assign({ value: "" }, r.when[el.dataset.arg], { op: el.value }); }); },
    ruleVal(el) { ruleEdit((tb) => { const r = tb.rows[Number(el.dataset.id)]; r.when[el.dataset.arg] = Object.assign({ op: "=" }, r.when[el.dataset.arg], { value: el.value.trim() }); }); },
    ruleThen(el) { ruleEdit((tb) => { tb.rows[Number(el.dataset.id)].then[el.dataset.arg] = el.value; }); },
    testVal(el) { ui.test[el.dataset.arg] = el.value; ui.testResult = null; return false; }
  };

  // What the reader has looked at (the missions ask for it).
  function noteSeen() {
    if (ui.app !== "monitor" || ui.monTab !== "instances" || !ui.inst) return;
    const inst = E.instById(S, ui.inst); if (!inst) { ui.inst = null; return; }
    const v = E.view(S, inst);
    if (!v.visible) return;
    if (inst.status === "Completed") S.flags.sawCompleted = true;
    if (inst.status === "Failed") S.flags.sawFailed = true;
    if (!v.full) S.flags.sawNoSteps = true;
  }

  // ---------- render ----------
  const keyOf = (el) => (!el || el === document.body ? null : el.id ? "#" + el.id : el.dataset && (el.dataset.act || el.dataset.chg)
    ? (el.dataset.act ? `[data-act="${el.dataset.act}"]` : `[data-chg="${el.dataset.chg}"]`) + (el.dataset.id != null ? `[data-id="${el.dataset.id}"]` : "") + (el.dataset.arg != null ? `[data-arg="${el.dataset.arg}"]` : "") : null);
  function render() {
    const focus = keyOf(document.activeElement);
    $("sb-user").innerHTML = D.users.map((u) => `<option value="${u.id}"${u.id === S.user ? " selected" : ""}>${esc(u.name + " · " + t(u.title))}</option>`).join("");
    $("sb-clock").textContent = "🕘 " + fmt(S.now);
    const counts = { missions: missionsDone() + "/" + D.missions.length, inbox: E.inbox(S, S.user).length || "", monitor: S.instances.filter((i) => i.status === "Failed" && E.view(S, i).visible).length || "" };
    $("sb-nav").innerHTML = APPS.map((a) => `<button type="button" data-act="go" data-arg="${a[0]}" id="sb-tab-${a[0]}" class="${ui.app === a[0] ? "active" : ""}" aria-current="${ui.app === a[0] ? "page" : "false"}">${esc(a[1])}${counts[a[0]] ? `<span class="sb-count">${counts[a[0]]}</span>` : ""}</button>`).join("");
    APPS.forEach((a) => { const p = $("sb-" + a[0]); p.hidden = ui.app !== a[0]; p.innerHTML = ui.app === a[0] ? VIEWS[a[0]]() : ""; });
    const toastEl = $("sb-toast"), tt = ui.toast;
    toastEl.hidden = !tt; toastEl.className = "sb-toast" + (tt && tt.bad ? " bad" : "");
    toastEl.innerHTML = tt ? `${tt.html} ${tt.extra || ""} ${tt.switchTo ? btn("switchUser", T("Switch to ", "切换到 ") + esc(E.userById[tt.switchTo].name), { id: tt.switchTo, primary: true, dom: "sb-switch" }) : ""} <button type="button" class="btn secondary" data-act="closeToast" aria-label="${T("Dismiss", "关闭")}" style="padding:.1rem .5rem">×</button>` : "";
    // on a phone each table row becomes a card; every cell then needs its column name
    document.querySelectorAll("main .sb-table").forEach((tb) => {
      const heads = Array.from(tb.querySelectorAll("thead th")).map((th) => th.textContent.trim());
      if (!heads.length) return;
      tb.classList.add("stack");
      tb.querySelectorAll("tbody tr").forEach((tr) => Array.from(tr.children).forEach((td, i) => { td.dataset.th = heads[i] || ""; }));
    });
    if (ui.toTop) { ui.toTop = false; const nav = $("sb-nav"); if (nav && nav.getBoundingClientRect().top < 0) window.scrollTo(0, window.scrollY + nav.getBoundingClientRect().top); }
    if (focus) { const el = document.querySelector(focus); if (el && el !== document.activeElement) try { el.focus({ preventScroll: true }); } catch (e) { /* not focusable */ } }
  }
  function after() { noteSeen(); missionState(); save(); render(); }

  // Static parts: what is simplified, and the sources.
  function statics() {
    const list = $("sb-simp-list"), all = (window.IBM_SOURCES && window.IBM_SOURCES.all) || {};
    if (list) list.innerHTML = (D.simplified || []).map((x) => `<li>${t(x)}</li>`).join("");
    const src = $("sb-sources");
    if (src) src.innerHTML = (D.sourceKeys || []).filter((k) => all[k]).map((k) => `<li><a href="${esc(all[k][1])}" target="_blank" rel="noopener">${esc(all[k][0])}</a></li>`).join("");
  }

  // A change must not replace the button the reader is in the middle of pressing, so a render that
  // follows a change waits a moment when a pointer went down just now; the click then renders itself.
  let timer = null, lastDown = 0;
  document.addEventListener("pointerdown", () => { lastDown = Date.now(); }, true);
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-act]");
    if (!el || el.disabled) return;
    clearTimeout(timer);
    ui.toast = null;
    if (el.dataset.act !== "reset" && el.dataset.act !== "resetYes") ui.confirmReset = false;
    ACT[el.dataset.act](el);
    after();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const el = ev.target.closest && ev.target.closest("g[data-act]");
    if (!el) return;
    ev.preventDefault(); ui.toast = null; ACT[el.dataset.act](el); after();
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target, name = el.dataset && el.dataset.chg;
    if (!name || !CHG[name]) return;
    if (name !== "noop" && name !== "doc" && name !== "taskForm" && name !== "testVal") ui.toast = null;
    if (CHG[name](el) === false) { save(); return; }
    noteSeen(); missionState(); save();
    clearTimeout(timer);
    timer = setTimeout(render, Date.now() - lastDown < 400 ? 250 : 0);
  });
  $("sb-user").dataset.chg = "user";
  $("sb-plus-hour").dataset.act = "hour";
  $("sb-plus-day").dataset.act = "day";

  // The notice links to the list of simplifications, which is folded away until asked for.
  document.addEventListener("click", (ev) => { const a = ev.target.closest('a[href="#sb-simplified"]'); if (a && $("sb-simp-details")) $("sb-simp-details").open = true; });
  const start = location.hash.slice(1);
  if (VIEWS[start]) ui.app = start;
  statics();
  after();
  window.SBX_APP = { layout, diagram, state: () => S, ui, engine: E, render };
})();
