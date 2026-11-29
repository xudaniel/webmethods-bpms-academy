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

  $("up-checked").innerHTML = (zh ? "最近一次对照 IBM 页面核对：" : "Last checked against the IBM pages: ") + fmt(U.checked) +
    (zh ? `。共 ${order.length} 个 IBM 官方页面。` : `. ${order.length} official IBM pages.`);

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

  $("up-print").addEventListener("click", () => window.print());
  $("up-reset").addEventListener("click", () => {
    state.checks = {}; save(state);
    document.querySelectorAll("[data-check]").forEach((b) => { b.checked = false; });
    renderPlan();
  });
})();
