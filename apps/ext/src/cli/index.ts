#!/usr/bin/env node

import { parseArgs } from "node:util";
import { detectDevServerPort, detectFrameworks } from "./detector.js";
import { createProxyServer } from "./proxy.js";

interface CliArgs {
  port: string;
  "app-port": string | undefined;
  url: string | undefined;
  workspace: string;
  silent: boolean;
  verbose: boolean;
  help: boolean;
  host: string;
}

function printBanner(): void {}

function printHelp(): void {}

async function runCli(args: string[]): Promise<void> {
  const { values, positionals } = parseArgs({
    options: {
      "app-port": { type: "string", short: "a" },
      url: { type: "string", short: "u" },
      port: { type: "string", short: "p", default: "3100" },
      workspace: { type: "string", short: "w", default: process.cwd() },
      silent: { type: "boolean", short: "s", default: false },
      verbose: { type: "boolean", short: "v", default: false },
      help: { type: "boolean", short: "h", default: false },
      host: { type: "string", default: "localhost" },
    },
    args,
    allowPositionals: true,
  });

  const options = values as unknown as CliArgs;

  // Support positional argument for app-port
  if (positionals.length > 0 && !options["app-port"]) {
    options["app-port"] = positionals[0] as string;
  }

  if (options.help) {
    printBanner();
    printHelp();
    return;
  }

  printBanner();

  const port = parseInt(options.port as string, 10);
  const workspace = options.workspace;

  let appPort = options["app-port"] ? parseInt(options["app-port"] as string, 10) : null;
  const appUrl = options.url;

  if (!appPort && appUrl) {
    const parsed = new URL(appUrl);
    appPort = parseInt(parsed.port || (parsed.protocol === "https:" ? "443" : "80"), 10);
  }

  if (!appPort) {
    const detected = await detectDevServerPort(workspace);
    if (detected) {
      appPort = detected;
    } else {
      printHelp();
      process.exit(1);
    }
  }

  if (Number.isNaN(appPort) || Number.isNaN(port)) {
    process.exit(1);
  }

  const frameworks = await detectFrameworks(workspace);

  await createProxyServer({
    port,
    appPort,
    workspace,
    silent: options.silent,
    verbose: options.verbose,
    frameworks,
    host: options.host,
  });
}

const cliArgs = process.argv.slice(2);
runCli(cliArgs).catch((_err) => {
  process.exit(1);
});
