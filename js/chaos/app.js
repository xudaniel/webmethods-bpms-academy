// Chaos Lab UI (chaos.html).
(function () {
  "use strict";
  const L = window.L || ((en, zh) => (window.LANG === "zh" && zh ? zh : en));
  const lang = window.LANG === "zh" ? "zh" : "en";
  const DATA = window.CHAOS_DATA;
  const CHAOS = window.CHAOS;
  const state = CHAOS.newState();
  let current = null;
  const $ = (id) => document.getElementById(id);
  const t = (pair) => (pair && (pair[lang] || pair.en)) || "";
  const toast = (msg, bad) => {
    const el = $("ch-toast");
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle("bad", !!bad);
  };

  function renderToc() {
    $("ch-toc").innerHTML = DATA.scenarios.map((s) =>
      `<button class="tile" type="button" data-id="${s.id}"><strong>${t(s.title)}</strong><small>${t(s.symptom)}</small></button>`
    ).join("");
  }

  function renderLab() {
    const sc = CHAOS.scenario(current);
    if (!sc) return;
    $("ch-lab").hidden = false;
    $("ch-title").textContent = t(sc.title);
    $("ch-symptom").textContent = t(sc.symptom);
    const snap = CHAOS.snapshot(state);
    const m = snap.monitor;
    $("ch-inst").textContent = m.instance
      ? L(`Instance ${m.instance.id}: ${m.instance.status}` + (m.instance.waitingStep ? `, waiting at ${m.instance.waitingStep}` : ""),
          `实例 ${m.instance.id}：${m.instance.status}` + (m.instance.waitingStep ? `，停在 ${m.instance.waitingStep}` : ""))
      : L("Inject the fault to open a Monitor view.", "先注入故障，才会出现 Monitor 视图。");
    $("ch-steps").textContent = JSON.stringify(m.steps, null, 2);
    $("ch-pipe").textContent = JSON.stringify(m.pipeline, null, 2);
    $("ch-audit").textContent = (m.audit || []).map((a) => t(a.msg)).join("\n");
    $("ch-queue").textContent = JSON.stringify({ tasks: m.tasks, queue: m.queue }, null, 2);
    $("ch-causes").innerHTML = sc.causes.map((c) =>
      `<button class="tile lab-choice" type="button" data-cause="${c.id}">${t(c.label)}</button>`
    ).join("");
    $("ch-fixes").innerHTML = sc.fixes.map((f) =>
      `<button class="tile lab-choice" type="button" data-fix="${f.id}">${t(f.label)}</button>`
    ).join("");
    $("ch-facts").innerHTML = sc.facts.map((id) => `<a href="index.html#kb-${id.split(".")[0]}">${id}</a>`).join(" · ");
    if (snap.verified) {
      $("ch-result").textContent = snap.verified === "pass"
        ? L("Pass. The instance recovered.", "通过。实例已经恢复。")
        : L("Fail. The instance is still broken.", "未通过。实例仍然有问题。");
    } else {
      $("ch-result").textContent = "";
    }
  }

  renderToc();
  $("ch-toc").addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]");
    if (!b) return;
    current = b.dataset.id;
    CHAOS.inject(state, current);
    toast(L("Fault injected. Read Monitor, then diagnose.", "故障已注入。先读 Monitor，再诊断。"));
    renderLab();
  });
  $("ch-inject").addEventListener("click", () => {
    if (!current) return;
    CHAOS.inject(state, current);
    toast(L("Fault injected again.", "已再次注入故障。"));
    renderLab();
  });
  $("ch-causes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cause]");
    if (!b) return;
    const r = CHAOS.diagnose(state, b.dataset.cause);
    [...$("ch-causes").children].forEach((el) => el.classList.remove("ok", "bad"));
    b.classList.add(r.correct ? "ok" : "bad");
    toast(r.correct ? L("That is the root cause.", "这就是根因。") : L("Not the root cause. Read the Monitor view again.", "这不是根因。再读一遍 Monitor 视图。"), !r.correct);
  });
  $("ch-fixes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fix]");
    if (!b) return;
    const r = CHAOS.applyFix(state, b.dataset.fix);
    [...$("ch-fixes").children].forEach((el) => el.classList.remove("ok", "bad"));
    b.classList.add(r.ok ? "ok" : "bad");
    toast(r.ok ? L("Fix applied. Now Resubmit.", "修复已应用。现在重新提交。") : L("That fix does not repair this fault.", "这个修复解决不了这个故障。"), !r.ok);
    renderLab();
  });
  $("ch-resubmit").addEventListener("click", () => {
    const r = CHAOS.resubmit(state);
    toast(r.ok ? L("Resubmitted.", "已重新提交。") : L("Apply the right fix before Resubmit.", "重新提交前先应用正确的修复。"), !r.ok);
    renderLab();
  });
  $("ch-verify").addEventListener("click", () => {
    const r = CHAOS.verify(state);
    toast(r.pass ? L("Pass.", "通过。") : L("Fail.", "未通过。"), !r.pass);
    renderLab();
  });
  window.CHAOS_APP = { state: () => state, current: () => current };
})();
