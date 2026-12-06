#!/usr/bin/env bash
# iKuai MCP server launcher for DSH (stdio).
#
# Address and token are injected as environment variables by the mcp-client
# ${credential:...} templates (values come from the DSH credential store, which
# the Plugins-page settings form writes). A legacy credentials.env is still
# accepted as a fallback, so older installs keep working.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

export IKUAI_SKIP_SETUP=1
export IKUAI_CLI_CACHE_DIR="$HERE/.cli-cache"

# Legacy fallback: only fill variables NOT injected by the templates.
CRED_FILE="$HERE/credentials.env"
if [[ -f "$CRED_FILE" ]]; then
  while IFS='=' read -r key value; do
    key="${key//[[:space:]]/}"
    [[ -z "$key" || "$key" == \#* ]] && continue
    value="${value%\"}"; value="${value#\"}"; value="${value%\'}"; value="${value#\'}"
    if [[ -z "${!key:-}" ]]; then
      export "$key=$value"
    fi
  done < "$CRED_FILE"
fi

: "${IKUAI_BASE_URL:?Set it in the Plugins > iKuai router > Configure form, or in credentials.env}"
: "${IKUAI_TOKEN:?Set it in the Plugins > iKuai router > Configure form, or in credentials.env}"

export IKUAI_BASE_URL IKUAI_TOKEN
exec "$(command -v node)" "$HERE/ikuai-router.js" "$@"
