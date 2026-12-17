#!/bin/sh
# 本地起服务并跑 t1 + t5 + t6。用法：sh run_local.sh 8765
# 可选：CHROME=/path/to/chrome 指定浏览器（默认找系统 Chrome / Chromium）
cd "$(dirname "$0")"
PORT=${1:-8765}
if [ -z "${CHROME:-}" ]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Chromium.app/Contents/MacOS/Chromium" "$(command -v chromium 2>/dev/null)" "$(command -v google-chrome 2>/dev/null)"; do
    [ -n "$c" ] && [ -x "$c" ] && CHROME="$c" && break
  done
  export CHROME
fi
(cd .. && exec python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1) & SRV=$!
sleep 1
BASE="http://127.0.0.1:$PORT/" OUT=t1_result.json node t1_app.mjs
BASE="http://127.0.0.1:$PORT/" OUT=t5_result.json node t5_page.mjs
BASE="http://127.0.0.1:$PORT/" OUT=t6_result.json node t6_design.mjs
kill $SRV
