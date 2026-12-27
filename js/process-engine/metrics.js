// Prometheus text exposition and in-memory counters for the teaching server. Not IBM software.

const BUCKETS = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];

export function createMetrics() {
  return {
    started: 0,
    completed: 0,
    failed: 0,
    dlq: 0,
    active: 0,
    durations: [],
    buckets: BUCKETS.slice()
  };
}

export function observeStart(metrics) {
  metrics.started += 1;
  metrics.active += 1;
}

export function observeComplete(metrics, ms) {
  metrics.completed += 1;
  metrics.active = Math.max(0, metrics.active - 1);
  if (ms != null) metrics.durations.push(Number(ms) || 0);
}

export function observeFail(metrics, ms) {
  metrics.failed += 1;
  metrics.active = Math.max(0, metrics.active - 1);
  if (ms != null) metrics.durations.push(Number(ms) || 0);
}

export function setDlq(metrics, n) {
  metrics.dlq = Number(n) || 0;
}

export function setActive(metrics, n) {
  metrics.active = Number(n) || 0;
}

function bucketCounts(durations, buckets) {
  const counts = buckets.map(() => 0);
  durations.forEach((ms) => {
    buckets.forEach((b, i) => { if (ms <= b) counts[i] += 1; });
  });
  return counts;
}

export function renderPrometheus(metrics, extra) {
  const m = metrics || createMetrics();
  const more = extra || {};
  const lines = [];
  const put = (name, help, type, value) => {
    lines.push("# HELP " + name + " " + help);
    lines.push("# TYPE " + name + " " + type);
    lines.push(name + " " + value);
  };
  put("bpms_instances_started_total", "Process instances started", "counter", m.started);
  put("bpms_instances_completed_total", "Process instances completed", "counter", m.completed);
  put("bpms_instances_failed_total", "Process instances failed", "counter", m.failed);
  put("bpms_dlq_depth", "Dead-letter queue depth", "gauge", more.dlq != null ? more.dlq : m.dlq);
  put("bpms_active_instances", "Instances currently active", "gauge", more.active != null ? more.active : m.active);
  lines.push("# HELP bpms_step_duration_ms Step duration histogram in milliseconds");
  lines.push("# TYPE bpms_step_duration_ms histogram");
  const counts = bucketCounts(m.durations, m.buckets);
  m.buckets.forEach((b, i) => {
    lines.push('bpms_step_duration_ms_bucket{le="' + b + '"} ' + counts[i]);
  });
  lines.push('bpms_step_duration_ms_bucket{le="+Inf"} ' + m.durations.length);
  const sum = m.durations.reduce((a, b) => a + b, 0);
  lines.push("bpms_step_duration_ms_sum " + sum);
  lines.push("bpms_step_duration_ms_count " + m.durations.length);
  return lines.join("\n") + "\n";
}

export { BUCKETS };
