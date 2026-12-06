/**
 * iKuai connector bundle — Host half of the configuration surface.
 *
 * This empty plugin exists so the bundle owns a Loader row whose package name
 * is `@local/dsh-ikuai-mcp`. The browser half (client.js) attaches to this row
 * and registers a configuration page into the Plugins manager, where the user
 * can set the router address and API token. The MCP bridge (mcp-ikuai row)
 * reads those values from the DSH credential store via ${credential:...}.
 */
'use strict'
exports.apply = function apply() {}
