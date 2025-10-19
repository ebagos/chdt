import {
  assertEquals,
  assertThrows,
} from "https://deno.land/std@0.210.0/assert/mod.ts";
import { parseArgs } from "@/cli/parser.ts";

Deno.test("parseArgs - 正常系: デフォルト値", () => {
  const options = parseArgs([]);

  assertEquals(options.configPath, "./config.json");
  assertEquals(options.execute, false);
  assertEquals(options.logLevel, "INFO");
  assertEquals(options.help, false);
  assertEquals(options.version, false);
});

Deno.test("parseArgs - 正常系: --config フラグ", () => {
  const options = parseArgs(["--config", "my-config.json"]);

  assertEquals(options.configPath, "my-config.json");
});

Deno.test("parseArgs - 正常系: -c エイリアス", () => {
  const options = parseArgs(["-c", "custom.json"]);

  assertEquals(options.configPath, "custom.json");
});

Deno.test("parseArgs - 正常系: --execute フラグ", () => {
  const options = parseArgs(["--execute"]);

  assertEquals(options.execute, true);
});

Deno.test("parseArgs - 正常系: -e エイリアス", () => {
  const options = parseArgs(["-e"]);

  assertEquals(options.execute, true);
});

Deno.test("parseArgs - 正常系: --help フラグ", () => {
  const options = parseArgs(["--help"]);

  assertEquals(options.help, true);
});

Deno.test("parseArgs - 正常系: -h エイリアス", () => {
  const options = parseArgs(["-h"]);

  assertEquals(options.help, true);
});

Deno.test("parseArgs - 正常系: --version フラグ", () => {
  const options = parseArgs(["--version"]);

  assertEquals(options.version, true);
});

Deno.test("parseArgs - 正常系: -v エイリアス", () => {
  const options = parseArgs(["-v"]);

  assertEquals(options.version, true);
});

Deno.test("parseArgs - 正常系: --log-level DEBUG", () => {
  const options = parseArgs(["--log-level", "DEBUG"]);

  assertEquals(options.logLevel, "DEBUG");
});

Deno.test("parseArgs - 正常系: --log-level ERROR", () => {
  const options = parseArgs(["--log-level", "ERROR"]);

  assertEquals(options.logLevel, "ERROR");
});

Deno.test("parseArgs - 正常系: -l エイリアス", () => {
  const options = parseArgs(["-l", "DEBUG"]);

  assertEquals(options.logLevel, "DEBUG");
});

Deno.test("parseArgs - 正常系: 複数フラグの組み合わせ", () => {
  const options = parseArgs([
    "--config",
    "test.json",
    "--execute",
    "--log-level",
    "DEBUG",
  ]);

  assertEquals(options.configPath, "test.json");
  assertEquals(options.execute, true);
  assertEquals(options.logLevel, "DEBUG");
  assertEquals(options.help, false);
  assertEquals(options.version, false);
});

Deno.test("parseArgs - 正常系: エイリアスの組み合わせ", () => {
  const options = parseArgs(["-c", "test.json", "-e", "-l", "ERROR"]);

  assertEquals(options.configPath, "test.json");
  assertEquals(options.execute, true);
  assertEquals(options.logLevel, "ERROR");
});

Deno.test("parseArgs - エラー系: 無効なlog-level値", () => {
  assertThrows(
    () => parseArgs(["--log-level", "INVALID"]),
    Error,
    "無効なlog-level値",
  );
});

Deno.test("parseArgs - エラー系: 小文字のlog-level値", () => {
  assertThrows(
    () => parseArgs(["--log-level", "info"]),
    Error,
    "無効なlog-level値",
  );
});

Deno.test("parseArgs - エラー系: 数値のlog-level値", () => {
  assertThrows(
    () => parseArgs(["--log-level", "123"]),
    Error,
    "無効なlog-level値",
  );
});

Deno.test("parseArgs - 正常系: 全フラグを指定", () => {
  const options = parseArgs([
    "--config",
    "/path/to/config.json",
    "--execute",
    "--log-level",
    "DEBUG",
    "--help",
    "--version",
  ]);

  assertEquals(options.configPath, "/path/to/config.json");
  assertEquals(options.execute, true);
  assertEquals(options.logLevel, "DEBUG");
  assertEquals(options.help, true);
  assertEquals(options.version, true);
});

Deno.test("parseArgs - 正常系: 絶対パスのconfig", () => {
  const options = parseArgs(["--config", "/absolute/path/to/config.json"]);

  assertEquals(options.configPath, "/absolute/path/to/config.json");
});

Deno.test("parseArgs - 正常系: 相対パスのconfig", () => {
  const options = parseArgs(["--config", "../parent/config.json"]);

  assertEquals(options.configPath, "../parent/config.json");
});
