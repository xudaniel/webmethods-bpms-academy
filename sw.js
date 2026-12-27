// Offline support for the IBM webMethods BPMS Academy.
// Network first: online visitors always get the latest version; the cache is the fallback when offline.
const CACHE = "wm-academy-v4.2.0";
const CORE = [
  "./", "index.html", "read.html", "brief.html", "optimization.html", "kit.html", "play.html", "run.html", "upgrade.html", "scenarios.html", "sandbox.html", "tasks.html", "chaos.html", "assessor.html", "engine.html", "agent-bpm.html", "ops-lab.html", "css/sandbox.css", "css/labs.css", "js/sandbox/engine.js", "js/sandbox/data.js", "js/sandbox/app.js", "js/zh/sandbox.js", "js/ibm-sources.js", "js/verified.js", "js/upgrade-data.js", "js/upgrade.js", "js/zh/upgrade.js", "js/scenarios-data.js", "js/scenarios.js", "js/zh/scenarios.js", "js/task-engine/engine.js", "js/task-engine/data.js", "js/task-engine/runtime.js", "js/task-engine/app.js", "js/zh/tasks.js", "js/chaos/data.js", "js/chaos/engine.js", "js/chaos/app.js", "js/zh/chaos.js", "js/assessor/data.js", "js/assessor/engine.js", "js/assessor/app.js", "js/zh/assessor.js", "js/process-engine/app.js", "js/process-engine/engine.js", "js/process-engine/kernel.js", "js/process-engine/browser-runtime.js", "js/process-engine/client.js", "js/process-engine/templates.js", "js/process-engine/bpmn.js", "js/process-engine/expr.js", "js/process-engine/dmn.js", "js/process-engine/duration.js", "js/process-engine/ir.js", "js/process-engine/util.js", "js/process-engine/store-memory.js", "js/process-engine/store-indexeddb.js", "js/process-engine/clock.js", "js/process-engine/transport.js", "js/process-engine/services.js", "js/process-engine/task-plugin.js", "js/process-engine/modeler.js", "js/process-engine/replay.js", "js/process-engine/share.js", "js/process-engine/studio-ui.js", "js/process-engine/agent-step.js", "js/process-engine/agent-templates.js", "js/process-engine/ops.js", "js/process-engine/metrics.js", "js/process-engine/otlp.js", "js/agent-bpm/app.js", "js/ops-lab/app.js", "js/zh/engine.js", "js/zh/agent-bpm.js", "js/zh/ops-lab.js", "css/brief.css", "css/kit.css", "js/brief.js", "js/kit.js", "js/zh/kit.js", "js/zh/run.js", "manifest.webmanifest",
  "css/styles.css", "css/read.css",
  "js/content.js", "js/knowledge.js", "js/howto.js", "js/lab.js", "js/support.js",
  "js/explainer.js", "js/explainer-app.js", "js/i18n.js", "js/zh/core.js", "js/zh/beginner.js", "js/zh/guides.js", "js/zh/explore.js", "js/zh/labs.js", "js/zh/read.js", "js/basics.js", "js/crash.js", "js/controls.js", "js/app.js", "js/kb-play.js", "js/decision-lab.js", "js/capstone.js", "js/read.js", "js/mobile.js", "js/diagrams.js", "js/puzzles.js", "js/swipe.js", "js/timemachine.js", "js/drills.js", "js/review.js", "js/search.js", "js/fun.js", "js/path.js", "js/story.js", "js/words.js", "js/pro.js",
  "assets/diagrams/process-vs-rules.svg", "assets/diagrams/rule-task-hot-deploy.svg",
  "assets/qr-site.png", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
