#!/bin/sh
# Create the database components a Process Engine needs.
# Exits 2 and prints the commands when no configurator binary is available.
set -eu
cd "$(dirname "$0")/.."
if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

USER_NAME="${WM_DB_USER:-wm}"
PASS="${WM_DB_PASSWORD:-manage}"
HOST="${WM_DB_HOST:-localhost}"
PORT="${WM_DB_PORT:-5432}"

# One invocation per database. -c accepts a comma-separated list
# (Installer 11.1, Database Component Configurator command).
# ProcessEngine, ProcessAudit and Archive: Installer 12.1,
# "Process Engine Database Components".
# ISCoreAudit, ISInternal, DistributedLocking, CrossReference, DocumentHistory:
# Installer 10.15, "Using the External RDBMS". Not re-checked as a 12.1 page.
# If a name is rejected, run: dbConfigurator.sh -pc
run_db() {
  database="$1"
  components="$2"
  url="jdbc:wm:postgresql://${HOST}:${PORT};databaseName=${database}"
  echo "---- ${database}: ${components}"
  echo "dbConfigurator.sh -a create -d pgsql -c ${components} -v latest -l \"${url}\" -u ${USER_NAME} -p <password>"
  if [ -n "${DCC_BIN:-}" ]; then
    "${DCC_BIN}" -a create -d pgsql -c "${components}" -v latest -l "${url}" -u "${USER_NAME}" -p "${PASS}"
  fi
}

run_db wmpe "ISCoreAudit,ISInternal,DistributedLocking,CrossReference,DocumentHistory,ProcessEngine"
run_db wmpa "ProcessAudit"
run_db wmarchive "Archive"

if [ -z "${DCC_BIN:-}" ]; then
  cat << 'EOF'

No DCC_BIN is set, so nothing was created. Database Component Configurator
is not part of the public Microservices Runtime image this track could verify.

Set DCC_BIN to dbConfigurator.sh from a Software AG / IBM webMethods install
(the published helm example calls /opt/softwareag/common/db/bin/dbConfigurator.sh
inside an image tagged wm-dcc:10.15). Then run this script again.

The helm example's own command is different and is not what this script runs.
It is quoted in README.md. Two differences, both unverified for 12.1:
it passes --dbms postgresql (the 11.1 command page lists pgsql, not postgresql)
and -pr IS,PRE (this script uses the component names on the installer pages).

-d pgsql is from the 11.1 command page. The jdbc:wm:postgresql URL is the form
in the helm example. This track did not run the two together on 12.1.
EOF
  exit 2
fi

echo "DCC finished. If a component name was rejected, run: ${DCC_BIN} -pc"
