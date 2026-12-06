// Upgrade planner (upgrade.html): renders the countdown, readiness check, steps, gaps and sources
// from window.UPGRADE (js/upgrade-data.js). Every item cites IBM's public, official documentation.
// Ticks are kept in this browser only (localStorage, wrapped in try/catch).
(function () {
  const U = window.UPGRADE;
  if (!U) return;
  const zh = window.LANG === "zh";
  const t = (o) => (o == null ? "" : typeof o === "string" ? o : zh && o.zh ? o.zh : o.en);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (id) => document.getElementById(id);
  const order = Object.keys(U.sources);
  const num = (k) => order.indexOf(k) + 1;
  const link = (k) => {
    const s = U.sources[k];
    if (!s) return "";
    return `<a href="${esc(s[1])}" target="_blank" rel="noopener">[${num(k)}] ${esc(s[0])}</a>`;
  };
  const cite = (ks) => `<p class="sources">${zh ? "IBM 官方来源：" : "IBM source: "}${ks.map(link).join(" · ")}</p>`;
  const fmt = (iso) => new Date(iso + "T12:00:00").toLocaleDateString(zh ? "zh-CN" : "en-GB", { day: "numeric", month: zh ? "long" : "short", year: "numeric" });
  const KEY = "wm-academy-upgrade-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* storage unavailable: ticks last for this visit */ } };
  const state = Object.assign({ checks: {}, steps: {} }, load());

  $("up-checked").innerHTML = zh
    ? `本页依据 ${order.length} 个 IBM 官方页面整理（${fmt(U.checked)}）。`
    : `Written from ${order.length} official IBM pages (organised ${fmt(U.checked)}).`;

  // ---------- the clock ----------
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const days = (iso) => Math.round((new Date(iso + "T12:00:00") - today) / 86400000);
  $("up-count").innerHTML = U.countdown.map((c) => {
    const d = days(c.date);
    const n = d >= 0 ? d : 0;
    return `<div class="tile"><strong>${n.toLocaleString(zh ? "zh-CN" : "en-GB")}</strong><small>${esc(t(c.label))} · ${esc(fmt(c.date))}</small></div>`;
  }).join("");
  const nowItem = { date: today.toISOString().slice(0, 10), now: true };
  const tl = U.timeline.concat([nowItem]).sort((a, b) => a.date.localeCompare(b.date));
  $("up-timeline").innerHTML = tl.map((e) => e.now
    ? `<li class="now"><time>${esc(fmt(e.date))}</time>${zh ? "今天" : "Today"}</li>`
    : `<li class="${e.date < nowItem.date ? "past" : ""}"><time>${esc(fmt(e.date))}</time>${esc(t(e.text))}</li>`).join("");
  $("up-clock-src").innerHTML = (zh ? "IBM 官方来源：" : "IBM source: ") + U.clockSources.map(link).join(" · ");

  // ---------- readiness check ----------
  $("up-questions").innerHTML = U.checks.map((c) => `<label><input type="checkbox" data-check="${c.id}"${state.checks[c.id] ? " checked" : ""}><span>${esc(t(c.q))}</span></label>`).join("");
  function renderPlan() {
    const on = U.checks.filter((c) => state.checks[c.id]);
    $("up-plan-empty").hidden = on.length > 0;
    $("up-plan").innerHTML = on.map((c) => `<li><strong>${esc(t(c.title))}</strong>${c.todo.map((x) => `<p>${esc(t(x))}</p>`).join("")}${cite(c.src)}</li>`).join("");
  }
  $("up-questions").addEventListener("change", (e) => {
    const box = e.target.closest("[data-check]"); if (!box) return;
    state.checks[box.dataset.check] = box.checked; save(state); renderPlan();
  });
  renderPlan();

  // ---------- steps ----------
  let html = "", n = 0;
  U.phases.forEach((p) => {
    html += `<h3 class="up-phase">${esc(t(p.title))}</h3><ol class="howto-steps" start="${n + 1}">`;
    p.steps.forEach((s) => {
      n += 1;
      const id = p.id + "-" + n;
      html += `<li class="up-step${state.steps[id] ? " done" : ""}"><label class="done"><input type="checkbox" data-step="${id}"${state.steps[id] ? " checked" : ""}> <strong>${esc(t(s.t))}</strong></label>
        ${s.d.map((x) => `<p>${esc(t(x))}</p>`).join("")}${cite(s.src)}</li>`;
    });
    html += "</ol>";
  });
  $("up-steps").innerHTML = html;
  $("up-steps").addEventListener("change", (e) => {
    const box = e.target.closest("[data-step]"); if (!box) return;
    state.steps[box.dataset.step] = box.checked; save(state);
    box.closest(".up-step").classList.toggle("done", box.checked);
  });

  // ---------- gaps and sources ----------
  $("up-gaps").innerHTML = U.gaps.map((g) => `<li>${esc(t(g))}</li>`).join("");
  $("up-sources").innerHTML = order.map((k) => `<li><a href="${esc(U.sources[k][1])}" target="_blank" rel="noopener">${esc(U.sources[k][0])}</a></li>`).join("");

  // ---------- readiness report (print / save as PDF, or download as Markdown) ----------
  const stepList = [];
  U.phases.forEach((p) => p.steps.forEach((s) => { stepList.push({ id: p.id + "-" + (stepList.length + 1), phase: t(p.title), s }); }));
  const nameBox = $("up-name");
  nameBox.value = state.name || "";
  nameBox.addEventListener("input", () => { state.name = nameBox.value.slice(0, 120); save(state); });

  function model() {
    const on = U.checks.filter((c) => state.checks[c.id]);
    const done = stepList.filter((x) => state.steps[x.id]);
    const cited = [];
    const use = (k) => { if (!cited.includes(k)) cited.push(k); return k; };
    U.clockSources.forEach(use);
    on.forEach((c) => c.src.forEach(use));
    stepList.forEach((x) => x.s.src.forEach(use));
    const ref = (ks) => ks.map((k) => "[" + (cited.indexOf(k) + 1) + "]").join(" ");
    return {
      name: (state.name || "").trim(),
      today: fmt(nowItem.date),
      clock: U.countdown.map((c) => ({ days: Math.max(days(c.date), 0), label: t(c.label), date: fmt(c.date) })),
      clockRef: ref(U.clockSources),
      answers: U.checks.map((c) => ({ yes: !!state.checks[c.id], q: t(c.q) })),
      todos: on.map((c) => ({ title: t(c.title), lines: c.todo.map(t), ref: ref(c.src) })),
      steps: stepList.map((x) => ({ done: !!state.steps[x.id], phase: x.phase, title: t(x.s.t), ref: ref(x.s.src) })),
      doneCount: done.length,
      gaps: U.gaps.map(t),
      sources: cited.map((k, i) => ({ n: i + 1, title: U.sources[k][0], url: U.sources[k][1] })),
      verified: window.VERIFIED && window.VERIFIED.text ? window.VERIFIED.text() : "",
      page: location.origin + location.pathname
    };
  }

  const L = zh ? {
    title: "升级准备度报告：webMethods BPM 10.15 → 12.1", for: "对象", prepared: "生成日期",
    clock: "时间表", answers: "准备度自查：你的回答", yes: "是", no: "未勾选",
    todos: "你的待办（来自勾选项）", none: "没有勾选任何一项。下面的升级步骤适用于每一次升级。",
    steps: "升级步骤进度", of: (a, b) => `已完成 ${a} / ${b} 步`, gaps: "IBM 公开页面没有回答的问题（请直接问 IBM）",
    sources: "IBM 官方来源", src: "来源",
    notice: "Daniel Yuanpeng Xu 的个人项目，只引用 IBM 公开的官方文档。不是 IBM 官方材料，与 IBM、Software AG 及 IBM 的任何竞争对手均无隶属关系，也未获其认可。请以你所用版本和补丁级别的 IBM 指南为准，合同问题请向 IBM 确认。",
    licence: "内容采用 CC BY 4.0 许可（署名：Daniel Yuanpeng Xu）。", from: "生成自"
  } : {
    title: "Readiness report: webMethods BPM 10.15 → 12.1", for: "For", prepared: "Prepared",
    clock: "The clock", answers: "Readiness check: your answers", yes: "Yes", no: "Not ticked",
    todos: "Your to-dos (from the ticked items)", none: "Nothing was ticked. The upgrade steps below apply to every upgrade.",
    steps: "Upgrade steps", of: (a, b) => `${a} of ${b} steps done`, gaps: "Questions IBM's public pages do not answer (ask IBM directly)",
    sources: "Official IBM sources", src: "Source",
    notice: "Personal project by Daniel Yuanpeng Xu, built only from IBM's public, official documentation. Not official IBM material, and not affiliated with or endorsed by IBM, Software AG or any IBM competitor. Follow the IBM guide for your exact release and fix level, and confirm contract questions with IBM.",
    licence: "Content licensed under CC BY 4.0 (credit: Daniel Yuanpeng Xu).", from: "Made with"
  };

  function toHTML(m) {
    const box = (y) => (y ? "☑" : "☐");
    return `<h2>${esc(L.title)}</h2>
      <p class="rp-meta">${m.name ? `<strong>${esc(L.for)}:</strong> ${esc(m.name)} · ` : ""}<strong>${esc(L.prepared)}:</strong> ${esc(m.today)}</p>
      <h3>${esc(L.clock)}</h3>
      <ul>${m.clock.map((c) => `<li><strong>${c.days.toLocaleString(zh ? "zh-CN" : "en-GB")}</strong> ${esc(c.label)} · ${esc(c.date)}</li>`).join("")}</ul>
      <p class="rp-ref">${esc(L.src)}: ${esc(m.clockRef)}</p>
      <h3>${esc(L.answers)}</h3>
      <ul class="rp-boxes">${m.answers.map((a) => `<li>${box(a.yes)} ${esc(a.q)}</li>`).join("")}</ul>
      <h3>${esc(L.todos)}</h3>
      ${m.todos.length ? `<ol>${m.todos.map((d) => `<li><strong>${esc(d.title)}</strong>${d.lines.map((x) => `<p>${esc(x)}</p>`).join("")}<p class="rp-ref">${esc(L.src)}: ${esc(d.ref)}</p></li>`).join("")}</ol>` : `<p>${esc(L.none)}</p>`}
      <h3>${esc(L.steps)} <small>(${esc(L.of(m.doneCount, m.steps.length))})</small></h3>
      <ol class="rp-boxes">${m.steps.map((s) => `<li>${box(s.done)} ${esc(s.title)} <span class="rp-ref">${esc(s.ref)}</span></li>`).join("")}</ol>
      <h3>${esc(L.gaps)}</h3>
      <ul>${m.gaps.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
      <h3>${esc(L.sources)}</h3>
      <ol class="rp-src">${m.sources.map((s) => `<li>${esc(s.title)}<br><a href="${esc(s.url)}">${esc(s.url)}</a></li>`).join("")}</ol>
      <p class="rp-foot">${esc(m.verified)}</p>
      <p class="rp-foot">${esc(L.notice)} ${esc(L.licence)} ${esc(L.from)}: ${esc(m.page)}</p>`;
  }

  function toMD(m) {
    const box = (y) => (y ? "[x]" : "[ ]");
    const out = [`# ${L.title}`, "", (m.name ? `**${L.for}:** ${m.name} · ` : "") + `**${L.prepared}:** ${m.today}`, "", `## ${L.clock}`, ""];
    m.clock.forEach((c) => out.push(`- **${c.days}** ${c.label} · ${c.date}`));
    out.push("", `${L.src}: ${m.clockRef}`, "", `## ${L.answers}`, "");
    m.answers.forEach((a) => out.push(`- ${box(a.yes)} ${a.q}`));
    out.push("", `## ${L.todos}`, "");
    if (!m.todos.length) out.push(L.none);
    m.todos.forEach((d, i) => { out.push(`${i + 1}. **${d.title}**`); d.lines.forEach((x) => out.push(`   ${x}`)); out.push(`   ${L.src}: ${d.ref}`); });
    out.push("", `## ${L.steps} (${L.of(m.doneCount, m.steps.length)})`, "");
    m.steps.forEach((s) => out.push(`- ${box(s.done)} ${s.title} ${s.ref}`));
    out.push("", `## ${L.gaps}`, "");
    m.gaps.forEach((g) => out.push(`- ${g}`));
    out.push("", `## ${L.sources}`, "");
    m.sources.forEach((s) => out.push(`${s.n}. ${s.title}: ${s.url}`));
    out.push("", "---", "", m.verified, "", `${L.notice} ${L.licence} ${L.from}: ${m.page}`, "");
    return out.join("\n");
  }

  const report = $("up-report");
  const refreshReport = () => { if (!report.hidden) $("up-report-body").innerHTML = toHTML(model()); };
  ["up-questions", "up-steps"].forEach((id) => $(id).addEventListener("change", refreshReport));
  nameBox.addEventListener("input", refreshReport);
  function openReport() {
    $("up-report-body").innerHTML = toHTML(model());
    report.hidden = false;
    report.scrollIntoView({ block: "start" });
  }
  $("up-print").addEventListener("click", openReport);
  $("up-report-print").addEventListener("click", () => {
    $("up-report-body").innerHTML = toHTML(model());
    document.body.classList.add("print-report");
    window.print();
  });
  window.addEventListener("afterprint", () => document.body.classList.remove("print-report"));
  $("up-report-md").addEventListener("click", () => {
    const blob = new Blob([toMD(model())], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `webmethods-12.1-readiness-${nowItem.date}.md`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("up-report-close").addEventListener("click", () => { report.hidden = true; $("check").scrollIntoView({ block: "start" }); });

  $("up-reset").addEventListener("click", () => {
    state.checks = {}; save(state);
    document.querySelectorAll("[data-check]").forEach((b) => { b.checked = false; });
    renderPlan(); refreshReport();
  });
})();
