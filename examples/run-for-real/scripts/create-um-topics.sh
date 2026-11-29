#!/bin/sh
# Create the two JMS topics the Process Engine example creates.
# The two commands run separately on purpose: in the helm example they sit in one
# YAML folded block and only the first runs (IBM/webmethods-helm-charts#115).
# Command and flags are copied from IBM/webmethods-helm-charts
# microservicesruntime/examples/process-engine/values.yaml
# (job deploy-pe-assets-to-um, image sagcr.azurecr.io/universalmessaging-tools:10.15).
#
# The 12.1 Universal Messaging server image documents
# runUMTool.sh ImportRealmYAML, not CreateJMSTopic. If this command is missing,
# create the topics in Enterprise Manager. See README.md.
set -eu
cd "$(dirname "$0")/.."
URL="${UM_URL:-nsp://localhost:9000}"

echo "CreateJMSTopic via the running UM container (URL ${URL})."
echo "This is the helm example's command. It was published for universalmessaging-tools:10.15."
for topic in PEBroadcastTopic PERestartTopic; do
  docker compose exec -T um runUMTool.sh CreateJMSTopic \
    -rname="${URL}" -channelname="${topic}" -synceachwrite=true
done
echo "Topics requested: PEBroadcastTopic, PERestartTopic."
echo "A Shared Durable connection factory named local_um is still a manual step."
echo "Type Shared Durable, name local_um: Process Engine 12.1, 'Configuring Process Engine"
echo "for Universal Messaging'. Enterprise Manager > Realms > umserver > JNDI tab."
