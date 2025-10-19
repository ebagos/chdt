import {
  assertEquals,
  assertThrows,
} from "https://deno.land/std@0.210.0/assert/mod.ts";
import { validateConfig, ValidationError } from "@/config/validator.ts";

Deno.test("validateConfig - 正常な設定を検証", () => {
  const config = {
    directories: ["./test1", "./test2"],
    compareLength: 10,
  };

  const result = validateConfig(config);

  assertEquals(result.directories, ["./test1", "./test2"]);
  assertEquals(result.compareLength, 10);
});

Deno.test("validateConfig - directories が配列でない場合エラー", () => {
  const config = {
    directories: "not an array",
    compareLength: 10,
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "directories は配列である必要があります",
  );
});

Deno.test("validateConfig - directories が空配列の場合エラー", () => {
  const config = {
    directories: [],
    compareLength: 10,
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "少なくとも1つのディレクトリを含む必要があります",
  );
});

Deno.test("validateConfig - directories に文字列以外が含まれる場合エラー", () => {
  const config = {
    directories: ["./test", 123],
    compareLength: 10,
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "directories[1] は文字列である必要があります",
  );
});

Deno.test("validateConfig - compareLength がない場合エラー", () => {
  const config = {
    directories: ["./test"],
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "compareLength フィールドが必要です",
  );
});

Deno.test("validateConfig - compareLength が数値でない場合エラー", () => {
  const config = {
    directories: ["./test"],
    compareLength: "10",
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "compareLength は数値である必要があります",
  );
});

Deno.test("validateConfig - compareLength が整数でない場合エラー", () => {
  const config = {
    directories: ["./test"],
    compareLength: 10.5,
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "compareLength は整数である必要があります",
  );
});

Deno.test("validateConfig - compareLength が0以下の場合エラー", () => {
  const config = {
    directories: ["./test"],
    compareLength: 0,
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "compareLength は正の整数である必要があります",
  );
});

Deno.test("validateConfig - 設定がnullの場合エラー", () => {
  assertThrows(
    () => validateConfig(null),
    ValidationError,
    "設定はオブジェクトである必要があります",
  );
});

Deno.test("validateConfig - 設定がundefinedの場合エラー", () => {
  assertThrows(
    () => validateConfig(undefined),
    ValidationError,
    "設定はオブジェクトである必要があります",
  );
});

Deno.test("validateConfig - 設定がオブジェクトでない場合エラー", () => {
  assertThrows(
    () => validateConfig("not an object"),
    ValidationError,
    "設定はオブジェクトである必要があります",
  );
});

Deno.test("validateConfig - directories フィールドがない場合エラー", () => {
  const config = {
    compareLength: 10,
  };

  assertThrows(
    () => validateConfig(config),
    ValidationError,
    "directories フィールドが必要です",
  );
});
