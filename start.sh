#!/bin/sh
# YouTube PO-token server with watchdog: restart it if it dies (helps vs datacenter-IP bot checks).
if [ -f /opt/pot/server/build/main.js ]; then
  ( while true; do
      echo "[pot] starting PO-token server..."
      node /opt/pot/server/build/main.js 2>&1
      echo "[pot] exited, restarting in 5s"
      sleep 5
    done ) &
else
  echo "[pot] not built, skipping"
fi
exec node server.js
