#!/usr/bin/env bash
# iKuai MCP server launcher for DSH (stdio).
# Reads credentials from a local file so they never enter the chat,
# the process environment, or the DSH patch. The file is re-read on every
# connection, so editing it takes effect on the next reconnect (no DSH restart).
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

export IKUAI_SKIP_SETUP=1
export IKUAI_CLI_CACHE_DIR="$HERE/.cli-cache"

CRED_FILE="$HERE/credentials.env"
if [[ ! -f "$CRED_FILE" ]]; then
  echo "[ikuai-launch] credentials file missing: $CRED_FILE" >&2
  echo "[ikuai-launch] copy credentials.example.env to credentials.env and fill in your token" >&2
  exit 1
fi
# shellcheck disable=SC1090
source "$CRED_FILE"

: "${IKUAI_BASE_URL:?set IKUAI_BASE_URL in credentials.env, e.g. https://192.168.1.1}"
: "${IKUAI_TOKEN:?set IKUAI_TOKEN in credentials.env (API token from the router web UI)}"

export IKUAI_BASE_URL IKUAI_TOKEN
exec "$(command -v node)" "$HERE/ikuai-router.js" "$@"
