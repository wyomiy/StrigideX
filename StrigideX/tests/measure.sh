#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
python -m http.server 8142 -b 127.0.0.1 -d online >/dev/null 2>&1 &
srv=$!
trap 'kill $srv' EXIT
"$LIGHTHOUSE" http://127.0.0.1:8142/ --only-categories=performance,accessibility --output=json --output-path="$1" --chrome-flags='--no-sandbox --headless --disable-gpu --disable-dev-shm-usage' --quiet

