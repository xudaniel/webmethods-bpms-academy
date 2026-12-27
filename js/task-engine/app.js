// Task Engine browser UI (tasks.html). Uses TASK_RUNTIME. Teaching simulation.
(function () {
  "use strict";
  const L = window.L || ((en) => en);
  const DATA = window.TASK_ENGINE_DATA;
  const RT = window.TASK_RUNTIME.create({ data: DATA });
  const state = RT.newState();
  let user = "sam";
  let selected = null;
  let tab = "inbox";

  const $ = (id) => document.getElementById(id);
  const toast = (msg, bad) => {
    const el = $("te-toast");
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle("bad", !!bad);
  };
  const fmt = (ms) => {
    if (ms == null) return "—";
    const h = Math.round(ms / 3600000);
    return h + "h";
  };
  const statusClass = (s) => s === "Completed" ? "ok" : s === "Expired" || s === "Error" ? "bad" : s === "Suspended" ? "hold" : "run";

  function fillUsers() {
    $("te-user").innerHTML = DATA.users.map((u) => `<option value="${u.id}">${u.name}</option>`).join("");
    $("te-user").value = user;
  }

  function renderClock() {
    $("te-clock").textContent = new Date(state.now).toISOString().replace(".000Z", "Z");
  }

  function renderProcess() {
    const inst = state.instances[0];
    if (!inst) {
      $("te-process").textContent = L("No instance yet.", "还没有实例。");
      return;
    }
    $("te-process").textContent = L(
      `Instance ${inst.id}: ${inst.status}` + (inst.waitingStep ? `, waiting at ${inst.waitingStep}` : ""),
      `实例 ${inst.id}：${inst.status}` + (inst.waitingStep ? `，停在 ${inst.waitingStep}` : "")
    );
  }

  function filteredTasks() {
    const q = $("te-filter-queue").value;
    const st = $("te-filter-status").value;
    return state.tasks.tasks.filter((t) => {
      if (q && t.queue !== q) return false;
      if (st && t.status !== st) return false;
      if (tab === "inbox" && t.assignedTo.indexOf(user) < 0 && DATA.users.find((u) => u.id === user).roles.indexOf(t.role) < 0) return false;
      return true;
    });
  }

  function renderInbox() {
    const rows = filteredTasks();
    const tb = $("te-inbox-table").querySelector("tbody");
    if (!rows.length) {
      tb.innerHTML = `<tr><td colspan="5" class="lab-empty">${L("No tasks in this filter.", "这个筛选下没有任务。")}</td></tr>`;
    } else {
      tb.innerHTML = rows.map((t) => `<tr data-id="${t.id}" class="${t.id === selected ? "sel" : ""}"><td>${t.id}</td><td>${t.name}</td><td><span class="lab-status ${statusClass(t.status)}">${t.status}</span></td><td>${t.queue}</td><td>${fmt(t.slaAt == null ? null : t.slaAt - state.now)}</td></tr>`).join("");
    }
    renderDetail();
  }

  function renderDetail() {
    const box = $("te-detail");
    const t = selected && state.tasks.tasks.find((x) => x.id === selected);
    if (!t) {
      box.innerHTML = `<p class="lab-empty">${L("Select a task to inspect its payload.", "选一个任务，查看它的业务数据。")}</p>`;
      return;
    }
    box.innerHTML = `
      <p><strong>${t.name}</strong> · <span class="lab-status ${statusClass(t.status)}">${t.status}</span></p>
      <pre class="lab-pre">${JSON.stringify(t.data, null, 2)}</pre>
      <div class="lab-actions">
        <button class="btn" type="button" data-act="claim">${L("Claim", "认领")}</button>
        <button class="btn secondary" type="button" data-act="release">${L("Release", "释放")}</button>
        <button class="btn secondary" type="button" data-act="delegate">${L("Delegate to Lee", "委派给 Lee")}</button>
        <button class="btn" type="button" data-act="approve">${L("Approve", "批准")}</button>
        <button class="btn secondary" type="button" data-act="reject">${L("Reject", "拒绝")}</button>
      </div>`;
  }

  function renderAdmin() {
    const m = RT.engine.metrics(state.tasks);
    $("te-metrics").innerHTML = [
      [L("Total", "合计"), m.total],
      [L("Active", "Active"), m.counts.Active || 0],
      [L("Accepted", "Accepted"), m.counts.Accepted || 0],
      [L("Escalated", "已升级"), m.escalated],
      [L("Overdue", "已逾期"), m.overdue]
    ].map(([k, v]) => `<div class="tile"><small>${k}</small><strong>${v}</strong></div>`).join("");
    const task = selected && state.tasks.tasks.find((x) => x.id === selected);
    $("te-audit").textContent = task ? task.audit.map((a) => `${new Date(a.at).toISOString()}  ${a.by}  ${a.op}${a.detail ? "  " + a.detail : ""}`).join("\n") : L("Select a task.", "请选择一个任务。");
    $("te-instances").textContent = JSON.stringify(state.instances.map((i) => ({ id: i.id, status: i.status, waitingStep: i.waitingStep, pipeline: i.pipeline })), null, 2);
  }

  function render() {
    renderClock();
    renderProcess();
    renderInbox();
    renderAdmin();
    $("te-inbox").hidden = tab !== "inbox";
    $("te-admin").hidden = tab !== "admin";
  }

  function act(name) {
    if (!selected) return toast(L("Select a task first.", "请先选择一个任务。"), true);
    let r;
    if (name === "claim") r = RT.claim(state, selected, user);
    if (name === "release") r = RT.release(state, selected, user);
    if (name === "delegate") r = RT.delegate(state, selected, user, { userId: "lee" });
    if (name === "approve") { RT.claim(state, selected, user); r = RT.complete(state, selected, user, { approved: "true", decision: "Approve" }); }
    if (name === "reject") { RT.claim(state, selected, user); r = RT.complete(state, selected, user, { approved: "false", decision: "Reject" }); }
    if (name === "escalate") r = RT.escalate(state, selected, user);
    if (name === "suspend") r = RT.suspendTask(state, selected, user);
    if (name === "resume") r = RT.resumeTask(state, selected, user);
    if (!r || !r.ok) toast((r && r.code) || "failed", true);
    else toast(L("Done.", "已完成。"));
    render();
  }

  fillUsers();
  $("te-user").addEventListener("change", () => { user = $("te-user").value; render(); });
  $("te-hour").addEventListener("click", () => { RT.advance(state, 3600000); render(); });
  $("te-day").addEventListener("click", () => { RT.advance(state, 24 * 3600000); render(); });
  $("te-start-btn").addEventListener("click", () => {
    RT.start(state, { orderId: $("te-order").value, amount: Number($("te-amount").value), requester: "mia" });
    selected = state.instances[0] && state.instances[0].taskId;
    toast(L("Process started and paused on the manager task.", "流程已启动，停在经理任务上。"));
    render();
  });
  $("te-tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (!b) return;
    tab = b.dataset.tab;
    [...$("te-tabs").querySelectorAll("button")].forEach((x) => x.classList.toggle("on", x === b));
    render();
  });
  $("te-inbox-table").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    selected = tr.dataset.id;
    render();
  });
  $("te-detail").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (b) act(b.dataset.act);
  });
  ["te-escalate", "te-suspend", "te-resume"].forEach((id) => {
    $(id).addEventListener("click", () => act(id.replace("te-", "")));
  });
  $("te-filter-queue").addEventListener("change", render);
  $("te-filter-status").addEventListener("change", render);
  render();
  window.TASK_APP = { state: () => state, render };
})();
