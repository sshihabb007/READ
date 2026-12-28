import path from "node:path";

export const OPEN_GENERATIVE_AI_VERSION = "2.1.0";
export const MUAPI_CLI_PACKAGE = "muapi-cli";
export const MUAPI_CLI_VERSION = "0.2.8";

export function resolveMuapiCliEntry(mcpRuntimesDir) {
  return path.join(mcpRuntimesDir, "node_modules", ".bin", process.platform === "win32" ? "muapi.cmd" : "muapi");
}
