#!/bin/sh
# Fill config/application.properties from the template.
# The template's keys are cited in the template header. This script only
# substitutes the database user and password.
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
export USER_NAME PASS
python3 - << 'PY'
import os
from pathlib import Path
text = Path("config/application.properties.template").read_text()
text = text.replace("__WM_DB_USER__", os.environ["USER_NAME"])
text = text.replace("__WM_DB_PASSWORD__", os.environ["PASS"])
Path("config/application.properties").write_text(text)
print("Wrote config/application.properties")
PY
