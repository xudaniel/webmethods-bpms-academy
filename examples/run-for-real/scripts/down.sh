#!/bin/sh
# Remove containers and the database volume.
set -eu
cd "$(dirname "$0")/.."
docker compose --profile engine down -v
echo "Stack removed, including the PostgreSQL volume."
