// Migration Assessor UI (assessor.html).
(function () {
  "use strict";
  const L = window.L || ((en, zh) => (window.LANG === "zh" && zh ? zh : en));
  const lang = window.LANG === "zh" ? "zh" : "en";
  const DATA = window.ASSESSOR_DATA;
  const A = window.ASSESSOR;
  const t = (pair) => (pair && (pair[lang] || pair.en)) || "";
  const $ = (id) => document.getElementById(id);
  let profile = Object.assign({}, DATA.defaults);

  function readForm() {
    DATA.fields.forEach((f) => {
      const el = document.getElementById("as-" + f.id);
      if (el) profile[f.id] = el.value;
    });
  }

  function renderForm() {
    $("as-form").innerHTML = DATA.fields.map((f) => `
      <label>${t(f.label)}
        <select id="as-${f.id}">${f.options.map((o) => `<option value="${o.id}" ${profile[f.id] === o.id ? "selected" : ""}>${t(o.label)}</option>`).join("")}</select>
      </label>`).join("");
  }

  function render() {
    readForm();
    const r = A.assess(profile);
    $("as-scores").innerHTML = `
      <div class="tile"><small>${L("Risk", "风险")}</small><div class="lab-score">${r.riskScore}</div><small>${r.band}</small></div>
      <div class="tile"><small>${L("Effort", "工作量")}</small><div class="lab-score">${r.effortScore}</div></div>`;
    $("as-risks").innerHTML = r.risks.map((item) => `
      <article class="card">
        <h3>${t(item.title)}</h3>
        <p>${t(item.detail)}</p>
        <p class="sources">${item.facts.map((id) => `<a href="index.html#kb-${id.split(".")[0]}">${id}</a>`).join(" · ")}
          ${item.links.map((l) => ` · <a href="${l.href}">${t(l.label)}</a>`).join("")}</p>
      </article>`).join("");
    $("as-phases").innerHTML = r.phases.map((ph) => `<h3>${t(ph.title)}</h3><ul>${ph.items.map((it) => `<li>${t(it)}</li>`).join("")}</ul>`).join("");
    $("as-comps").innerHTML = r.components.map((c) => `<li><a href="${c.href}">${c.name}</a> — ${t(c.note)}</li>`).join("");
    $("as-md").textContent = A.markdown(r, lang);
  }

  function download() {
    const blob = new Blob([$("as-md").textContent], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = lang === "zh" ? "upgrade-assessment.zh.md" : "upgrade-assessment.md";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText($("as-md").textContent);
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = $("as-md").textContent;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  renderForm();
  $("as-form").addEventListener("change", render);
  $("as-download").addEventListener("click", download);
  $("as-copy").addEventListener("click", copy);
  render();
  window.ASSESSOR_APP = { profile: () => profile, render };
})();
