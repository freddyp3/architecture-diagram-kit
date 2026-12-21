#!/bin/bash
# Check a diagram spec: wrong ids and fields, overlaps, lines across cards, text that doesn't fit, missing labels.
#   check.sh diagram.js            exit code 1 if there are errors
#   check.sh --strict diagram.js   warnings count too
set -euo pipefail
strict=; [ "${1:-}" = --strict ] && { strict=1; shift; }
[ $# -eq 1 ] || { sed -n '2,4p' "$0"; exit 2; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$here/find-chrome.sh"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
python3 "$here/build.py" "$1" -o "$tmp/page.html" >/dev/null
"$chrome" --headless=new --disable-gpu --virtual-time-budget=3000 --user-data-dir="$tmp/profile" --dump-dom \
  "file://$tmp/page.html?check=1" >"$tmp/dom" 2>/dev/null || true
python3 - "$tmp/dom" "$1" "$strict" <<'PY'
import html, re, sys
dom = open(sys.argv[1], encoding="utf-8").read()
broken = re.search(r'<pre class="error">Diagram spec error\s*(.*?)</pre>', dom, re.S)
found = re.search(r'<pre id="diagram-check"[^>]*>CHECK-START\n(.*?)CHECK-END</pre>', dom, re.S)
if broken:
    lines = ["error: " + html.unescape(broken[1]).strip()]
elif found:
    lines = html.unescape(found[1]).splitlines()
else:
    lines = ["error: the page didn't run: is the spec valid JavaScript?"]
errors = sum(line.startswith("error") for line in lines)
print(*lines, f"{sys.argv[2]}: {errors} errors, {len(lines) - errors} warnings", sep="\n")
sys.exit(1 if errors or (sys.argv[3] and lines) else 0)
PY
