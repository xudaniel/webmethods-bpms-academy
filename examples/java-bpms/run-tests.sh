#!/usr/bin/env bash
# Compile and run the helper classes that do not need Integration Server libraries.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
OUT="$ROOT/out"
rm -rf "$OUT"
mkdir -p "$OUT"
javac --release 21 -d "$OUT" \
  "$ROOT/src/academy/bpms/PurchaseRequest.java" \
  "$ROOT/src/academy/bpms/PurchaseRules.java" \
  "$ROOT/src/academy/bpms/CorrelationKeys.java" \
  "$ROOT/src/academy/bpms/IdempotentLedger.java" \
  "$ROOT/src/academy/bpms/StepLog.java" \
  "$ROOT/test/academy/bpms/PurchaseRulesTest.java" \
  "$ROOT/test/academy/bpms/CorrelationAndIdempotencyTest.java"
java -cp "$OUT" academy.bpms.PurchaseRulesTest
java -cp "$OUT" academy.bpms.CorrelationAndIdempotencyTest
echo "java-bpms helper tests passed"
