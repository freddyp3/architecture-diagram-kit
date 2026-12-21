# Sourced by the other scripts: sets $chrome. Set CHROME=/path/to/chrome if it is not found automatically.
chrome=${CHROME:-}
for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Chromium.app/Contents/MacOS/Chromium" \
         google-chrome google-chrome-stable chromium chromium-browser; do
  [ -n "$chrome" ] && break
  if [ -x "$c" ] || command -v "$c" >/dev/null 2>&1; then chrome=$c; fi
done
[ -n "$chrome" ] || { echo "Chrome not found. Set CHROME=/path/to/chrome." >&2; exit 1; }
