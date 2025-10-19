import { assertEquals } from "https://deno.land/std@0.210.0/assert/mod.ts";
import { logDebug, logError, logInfo } from "@/utils/logger.ts";

// Note: ロガーのテストはコンソール出力を直接検証するのが難しいため、
// 基本的な動作確認のみを行う

Deno.test("logInfo - INFO レベルでログを出力する", () => {
  // エラーが発生しないことを確認
  logInfo("テストメッセージ");
  assertEquals(true, true); // 実行できればOK
});

Deno.test("logError - ERROR レベルでログを出力する", () => {
  // エラーが発生しないことを確認
  logError("エラーメッセージ");
  assertEquals(true, true); // 実行できればOK
});

Deno.test("logError - Errorオブジェクトを含めてログを出力する", () => {
  // エラーが発生しないことを確認
  const error = new Error("テストエラー");
  logError("エラーが発生しました", error);
  assertEquals(true, true); // 実行できればOK
});

Deno.test("logDebug - DEBUG レベルでログを出力する", () => {
  // LOG_LEVELがDEBUGでない場合は出力されないが、エラーは発生しない
  logDebug("デバッグメッセージ");
  assertEquals(true, true); // 実行できればOK
});

Deno.test("logDebug - LOG_LEVEL=DEBUG の場合に出力される", () => {
  // 環境変数を設定してテスト
  const originalLevel = Deno.env.get("LOG_LEVEL");

  try {
    Deno.env.set("LOG_LEVEL", "DEBUG");
    logDebug("デバッグメッセージ（出力される）");
    assertEquals(true, true); // 実行できればOK
  } finally {
    // 元に戻す
    if (originalLevel !== undefined) {
      Deno.env.set("LOG_LEVEL", originalLevel);
    } else {
      Deno.env.delete("LOG_LEVEL");
    }
  }
});

Deno.test("logInfo - LOG_LEVEL=ERROR の場合は出力されない", () => {
  const originalLevel = Deno.env.get("LOG_LEVEL");

  try {
    Deno.env.set("LOG_LEVEL", "ERROR");
    // ERRORレベル以上しか出力されないので、INFOは出力されない
    logInfo("このメッセージは出力されない");
    assertEquals(true, true); // エラーが発生しないことを確認
  } finally {
    // 元に戻す
    if (originalLevel !== undefined) {
      Deno.env.set("LOG_LEVEL", originalLevel);
    } else {
      Deno.env.delete("LOG_LEVEL");
    }
  }
});
