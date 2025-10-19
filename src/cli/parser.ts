import { parse } from "https://deno.land/std@0.210.0/flags/mod.ts";
import type { CliOptions } from "@/models/config.ts";

/**
 * コマンドライン引数をパースする
 *
 * @param args - コマンドライン引数（通常はDeno.args）
 * @returns パースされたCLIオプション
 * @throws {Error} 無効なlog-level値の場合
 *
 * @example
 * ```ts
 * const options = parseArgs(["--config", "my-config.json", "--execute"]);
 * console.log(options.configPath); // "my-config.json"
 * console.log(options.execute); // true
 * ```
 */
export function parseArgs(args: string[]): CliOptions {
  const parsed = parse(args, {
    string: ["config", "log-level"],
    boolean: ["execute", "help", "version"],
    default: {
      config: "./config.json",
      execute: false,
      "log-level": "INFO",
      help: false,
      version: false,
    },
    alias: {
      c: "config",
      e: "execute",
      h: "help",
      v: "version",
      l: "log-level",
    },
  });

  // log-levelの値を検証
  const logLevel = parsed["log-level"] as string;
  if (!["DEBUG", "INFO", "ERROR"].includes(logLevel)) {
    throw new Error(
      `無効なlog-level値: ${logLevel}。DEBUG、INFO、ERRORのいずれかを指定してください。`,
    );
  }

  return {
    configPath: parsed.config as string,
    execute: parsed.execute as boolean,
    logLevel: logLevel as "DEBUG" | "INFO" | "ERROR",
    help: parsed.help as boolean,
    version: parsed.version as boolean,
  };
}
