import path from "node:path";

export const FIRECRAWL_MCP_PACKAGE = "firecrawl-mcp";
export const FIRECRAWL_MCP_VERSION = "3.47.0";
export const FIRECRAWL_CLI_PACKAGE = "firecrawl-cli";
export const FIRECRAWL_CLI_VERSION = "1.32.0";

export function resolveFirecrawlMcpCli(mcpRuntimesDir) {
  return path.join(mcpRuntimesDir, "node_modules", FIRECRAWL_MCP_PACKAGE, "dist", "index.js");
}

export function resolveFirecrawlCliEntry(mcpRuntimesDir) {
  return path.join(mcpRuntimesDir, "node_modules", ".bin", process.platform === "win32" ? "firecrawl.cmd" : "firecrawl");
}
