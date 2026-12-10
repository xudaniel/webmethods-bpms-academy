// When the cited IBM pages were last checked. Written by `python tools/verify_fact_claims.py --stamp`
// after every quoted sentence was found; do not edit the VERIFIED line by hand.
// Fills every element with a data-verified attribute (planner, scenarios, knowledge base).
// A weekly GitHub Actions job (.github/workflows/ibm-check.yml) repeats the check and opens an issue if a page changed.
window.VERIFIED = {"date": "2026-12-10", "sentences": 213, "pages": 120, "facts": 199};
(function () {
  const V = window.VERIFIED;
  if (!V || !V.date) return;
  const zh = window.LANG === "zh";
  const when = new Date(V.date + "T12:00:00").toLocaleDateString(zh ? "zh-CN" : "en-GB",
    { day: "numeric", month: zh ? "long" : "short", year: "numeric" });
  const runs = "https://github.com/xudaniel/webmethods-bpms-academy/actions/workflows/ibm-check.yml";
  // data-verified="plain" leaves out the GitHub link (the planner and scenario pages link only to IBM).
  const line = (plain) => zh
    ? `🔁 <strong>最近一次对照 IBM 官方页面核对：${when}。</strong>引用的 ${V.sentences} 句原文全部仍在 ${V.pages} 个 IBM 官方页面上找到。之后每周自动再查一次，页面有变就会开一个 issue${plain ? "" : `（<a href="${runs}" target="_blank" rel="noopener">查看每周检查</a>）`}。`
    : `🔁 <strong>Last checked against IBM's pages: ${when}.</strong> All ${V.sentences} quoted sentences were still found on ${V.pages} official IBM pages. An automatic check repeats this every week and opens an issue if a page changes${plain ? "" : ` (<a href="${runs}" target="_blank" rel="noopener">see the weekly check</a>)`}.`;
  window.VERIFIED.text = () => line(true).replace(/<[^>]+>/g, "");
  function fill() {
    document.querySelectorAll("[data-verified]").forEach((el) => {
      el.innerHTML = line(el.dataset.verified === "plain");
      el.classList.add("verified-stamp");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill);
  else fill();
})();
