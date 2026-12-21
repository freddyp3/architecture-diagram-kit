#!/bin/bash
# Render a built diagram to PNG with headless Chrome, at twice the diagram's canvas size (3440 x 1800 by default).
#   export-png.sh diagram.html [out.png] [query]
# query: "step=done" (default: whole flow drawn, nothing lit) | "step=end" | "step=3" | "step=3&u=0.5" | "view=<groupId>&dstep=end"
# Set CHROME=/path/to/chrome if it is not found automatically.
set -euo pipefail
[ $# -ge 1 ] || { sed -n '2,5p' "$0"; exit 1; }
html=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
out=${2:-${html%.html}.png}
query=${3:-step=done}
. "$(dirname "${BASH_SOURCE[0]}")/find-chrome.sh"
size=$(sed -n 's/.*name="diagram-canvas" content="\([0-9]*\)x\([0-9]*\)".*/\1,\2/p' "$html" | head -1)
"$chrome" --headless=new --disable-gpu --hide-scrollbars --window-size="${size:-1720,900}" \
  --force-device-scale-factor=2 --virtual-time-budget=3000 \
  --screenshot="$out" "file://$html?$query" 2>/dev/null
echo "$out"
