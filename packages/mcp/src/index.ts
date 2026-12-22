import { execFile } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const run = promisify(execFile);

// packages/mcp/src/index.ts -> racine du monorepo
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const WEB = resolve(ROOT, "apps/web");
const MAX_LINES = 20;

type Result = { ok: boolean; output: string };

async function exec(cmd: string, args: string[], cwd: string): Promise<Result> {
  try {
    const { stdout, stderr } = await run(cmd, args, {
      cwd,
      maxBuffer: 10 * 1024 * 1024,
    });
    return { ok: true, output: stdout + stderr };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; message: string };
    return { ok: false, output: (err.stdout ?? "") + (err.stderr ?? err.message) };
  }
}

function summarize(label: string, { ok, output }: Result): string {
  if (ok) return `${label}: OK`;
  const lines = output
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const shown = lines.slice(0, MAX_LINES);
  const rest = lines.length - shown.length;
  return [
    `${label}: ECHEC (${lines.length} lignes)`,
    ...shown,
    rest > 0 ? `... +${rest} lignes masquees` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

const server = new McpServer({ name: "video-segmenter-front", version: "0.2.0" });

server.registerTool(
  "ping",
  { description: "Verifie que le serveur repond" },
  async () => ({ content: [{ type: "text", text: "pong" }] }),
);

server.registerTool(
  "run_checks",
  {
    description:
      "Lance le typecheck (tsc) et le lint (rslint) sur apps/web. Renvoie OK ou les 20 premieres lignes d'erreur de chaque outil.",
  },
  async () => {
    const [types, lint] = await Promise.all([
      exec(resolve(WEB, "node_modules/.bin/tsc"), ["--noEmit", "--pretty", "false"], WEB),
      exec(resolve(ROOT, "node_modules/.bin/rslint"), ["src"], WEB),
    ]);
    const text = [summarize("typecheck", types), summarize("lint", lint)].join("\n\n");
    return { content: [{ type: "text", text }] };
  },
);

await server.connect(new StdioServerTransport());
