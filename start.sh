#!/bin/sh
# Optional YouTube "proof of origin" token server (helps when YouTube blocks datacenter IPs). Skipped if it was not built.
# Logs go to stdout (not /tmp/pot.log) so the Render logs show whether it started.
if [ -f /opt/pot/server/build/main.js ]; then
  echo "[pot] starting PO-token server..."
  node /opt/pot/server/build/main.js 2>&1 &
  sleep 3
  if curl -fsS --max-time 5 http://127.0.0.1:4416/ping >/dev/null 2>&1; then
    echo "[pot] PO-token server is up (port 4416)"
  else
    echo "[pot] WARNING: PO-token server did not answer /ping"
  fi
else
  echo "[pot] not built, skipping"
fi
exec node server.js
