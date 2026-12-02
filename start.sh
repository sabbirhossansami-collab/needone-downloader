#!/bin/sh
# Optional YouTube "proof of origin" token server (helps when YouTube blocks datacenter IPs). Skipped if it was not built.
if [ -f /opt/pot/server/build/main.js ]; then node /opt/pot/server/build/main.js > /tmp/pot.log 2>&1 & fi
exec node server.js
