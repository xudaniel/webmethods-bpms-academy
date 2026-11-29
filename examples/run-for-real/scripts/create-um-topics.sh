#!/bin/sh
# Create the two JMS topics the Process Engine example creates.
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
echo "That name is in the 11.1 'Configuring Process Engine for Universal Messaging' page."
echo "The 12.1 overview says to create a connection factory and does not repeat the name."
