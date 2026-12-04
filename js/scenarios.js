// Scenario track (scenarios.html): renders window.SCENARIOS with bilingual pick.
(function () {
  const S = window.SCENARIOS;
  if (!S) return;
  const zh = window.LANG === "zh";
  const t = (o) => (o == null ? "" : typeof o === "string" ? o : zh && o.zh != null ? o.zh : o.en);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (id) => document.getElementById(id);
  const order = Object.keys(S.sources);
  const num = (k) => order.indexOf(k) + 1;
  const link = (k) => {
    const s = S.sources[k];
    if (!s) return "";
    return `<a href="${esc(s[1])}" target="_blank" rel="noopener">[${num(k)}] ${esc(s[0])}</a>`;
  };
  const cite = (ks) => (ks && ks.length
    ? `<p class="sources">${zh ? "公开来源：" : "Sources: "}${ks.map(link).join(" · ")}</p>`
    : "");

  const KB = window.KNOWLEDGE;
  const OFFICIAL = /^https:\/\/(www\.ibm\.com\/|github\.com\/IBM\/)/;
  const factById = new Map();
  if (KB && KB.topics) KB.topics.forEach((topic) => topic.facts.forEach((f) => factById.set(f.id, f)));
  const catalogFacts = (ids) => {
    const found = (ids || []).map((id) => factById.get(id)).filter(Boolean);
    if (!found.length) return "";
    return `<ul class="sc-facts">${found.map((f) => {
      const refs = (f.sources || []).map((n) => KB.sources[n]).filter((s) => s && OFFICIAL.test(s[1]))
        .map((s) => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`);
      return `<li>${esc(f.text)}${refs.length ? ` <span class="sources">(${refs.join(" · ")})</span>` : ""}</li>`;
    }).join("")}</ul>`;
  };
  const fmt = (iso) => new Date(iso + "T12:00:00").toLocaleDateString(zh ? "zh-CN" : "en-GB", {
    day: "numeric", month: zh ? "long" : "short", year: "numeric"
  });

  $("sc-checked").textContent = (zh ? "最近一次对照公开页面整理：" : "Last organised against public pages: ") + fmt(S.checked);

  // TOC
  $("sc-toc").innerHTML = S.scenarios.map((sc) =>
    `<a class="tile" href="#sc-${esc(sc.id)}"><strong>${esc(t(sc.title))}</strong><small>${esc(t(sc.symptom)).slice(0, 90)}…</small></a>`
  ).join("");

  function renderCheck(sc) {
    return (sc.check || []).map((q, qi) => {
      const key = `${sc.id}:${qi}`;
      const opts = q.a.map((o, i) =>
        `<button type="button" class="tile sc-opt" data-q="${esc(key)}" data-i="${i}">${esc(t(o))}</button>`
      ).join("");
      return `<div class="sc-q" data-answer="${q.c}" data-explain="${esc(t(q.e))}">
        <p><strong>${esc(t(q.q))}</strong></p>
        <div class="grid sc-opts">${opts}</div>
        <p class="sc-feedback sources" hidden></p>
      </div>`;
    }).join("");
  }

  $("sc-list").innerHTML = S.scenarios.map((sc) => {
    const steps = sc.steps.map((st, i) => {
      const links = (st.links || []).map((l) =>
        `<a href="${esc(l.href)}">${esc(t(l))}</a>`
      ).join(" · ");
      return `<li><strong>${esc(t(st.title))}</strong><p>${esc(t(st.body))}</p>${catalogFacts(st.facts)}${links ? `<p class="sources">${links}</p>` : ""}${cite(st.src)}</li>`;
    }).join("");
    const decisions = (sc.decisions || []).map((d) =>
      `<li><strong>${esc(t(d.q))}</strong><p>${esc(t(d.a))}</p>${cite(d.src)}</li>`
    ).join("");
    const mistakes = (sc.mistakes || []).map((m) => `<li>${esc(t(m))}</li>`).join("");
    const kb = (sc.kb || []).map((id) =>
      `<a href="index.html#kb-${esc(id)}">${esc(id)}</a>`
    ).join(" · ");
    const unverified = (sc.unverified || []).map((u) => `<li>${esc(t(u))}</li>`).join("");
    return `<article class="card sc-card" id="sc-${esc(sc.id)}">
      <h2>${esc(t(sc.title))}</h2>
      <p class="lead"><strong>${zh ? "症状 / 目标" : "Symptom / goal"}.</strong> ${esc(t(sc.symptom))} ${esc(t(sc.goal))}</p>
      <h3>${zh ? "步骤" : "Steps"}</h3>
      <ol class="howto-steps">${steps}</ol>
      <h3>${zh ? "决策点" : "Decision points"}</h3>
      <ul>${decisions}</ul>
      <h3>${zh ? "常见错误" : "Common mistakes"}</h3>
      <ul>${mistakes}</ul>
      <h3>${zh ? "自测" : "Self-check"}</h3>
      ${renderCheck(sc)}
      <h3>${zh ? "在真引擎上跑" : "Run it for real"}</h3>
      <p>${esc(t(sc.stack))}</p>
      <p><a class="btn secondary" href="${esc(sc.stack.href)}">${zh ? "打开「在真引擎上跑」→" : "Open Run it for real →"}</a></p>
      <p class="callout"><strong>${zh ? "该栈没有的组件：" : "Not in that stack: "}</strong>${esc(t(sc.stack.needs))}</p>
      ${unverified ? `<h3>${zh ? "未核实" : "Not verified"}</h3><ul class="sc-gap">${unverified}</ul>` : ""}
      <p class="sources">${zh ? "相关知识库主题：" : "Related knowledge topics: "}${kb}</p>
    </article>`;
  }).join("");

  // Sources list
  $("sc-sources").innerHTML = order.map((k) => {
    const s = S.sources[k];
    return `<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`;
  }).join("");

  // Self-check interactions
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".sc-opt");
    if (!b) return;
    const box = b.closest(".sc-q");
    const right = +box.dataset.answer;
    const picked = +b.dataset.i;
    const fb = box.querySelector(".sc-feedback");
    box.querySelectorAll(".sc-opt").forEach((x) => x.classList.remove("selected", "ok", "bad"));
    b.classList.add("selected", picked === right ? "ok" : "bad");
    fb.hidden = false;
    fb.textContent = (picked === right
      ? (zh ? "正确。" : "Correct. ")
      : (zh ? "不对。" : "Not quite. ")) + box.dataset.explain;
  });
})();
