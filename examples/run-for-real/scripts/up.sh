#!/bin/sh
# Start the database and Universal Messaging, then DCC, topics, then MSR.
# Stops before MSR when a manual step is still open.
set -eu
cd "$(dirname "$0")/.."
if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

echo "Starting PostgreSQL (public Docker Official Image, no IBM entitlement needed)."
docker compose up -d db

echo "Starting Universal Messaging. The image is pulled from cp.icr.io."
if ! docker compose up -d um; then
  echo ""
  echo "Universal Messaging did not start. Most often the pull was denied because"
  echo "this machine is not logged in to cp.icr.io (IBM entitlement needed)."
  echo "PostgreSQL was started; on its first start db/init.sql creates wmpe, wmpa and wmarchive."
  echo "Next: docker login cp.icr.io -u cp -p <entitlement key> (see README.md, step 1),"
  echo "then run this script again."
  exit 1
fi

echo "Waiting for PostgreSQL."
i=0
until docker compose exec -T db pg_isready -U "${WM_DB_USER:-wm}" -d wmpe >/dev/null 2>&1; do
  i=$((i + 1))
  if [ "$i" -gt 30 ]; then
    echo "PostgreSQL did not become ready."
    exit 1
  fi
  sleep 2
done

echo "Storage (wmpe, wmpa, wmarchive) is created by db/init.sql on the first start."
if ! ./scripts/dcc.sh; then
  echo "Stopped before Microservices Runtime: database components are not created yet."
  exit 1
fi

if ! ./scripts/create-um-topics.sh; then
  echo "Stopped before Microservices Runtime: UM topics were not created."
  echo "The Enterprise Manager fallback is in README.md."
  exit 1
fi

if [ -z "${WM_MSR_IMAGE:-}" ]; then
  echo "Set WM_MSR_IMAGE to an image built with product codes MSC,wmprt,PIEContainerExternalRDBMS,Monitor."
  exit 1
fi
LICENSE="${WM_LICENSE_FILE:-./license/licenseKey.xml}"
if [ ! -f "${LICENSE}" ]; then
  echo "License file not found at ${LICENSE}."
  echo "See license/README.md. The server will not start without SAG_IS_LICENSE_FILE."
  exit 1
fi

./scripts/render-config.sh
echo "Starting Microservices Runtime (profile engine) from ${WM_MSR_IMAGE}."
docker compose --profile engine up -d
echo "When it is up, open http://localhost:5555"
echo "The 12.1 Docker guide exposes primary port 5555. It does not state the Administrator password."
