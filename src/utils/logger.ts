/**
 * ログレベル
 */
type LogLevel = "DEBUG" | "INFO" | "ERROR";

/**
 * 現在のログレベルを取得する
 */
function getCurrentLogLevel(): LogLevel {
  const level = Deno.env.get("LOG_LEVEL");
  if (level === "DEBUG" || level === "INFO" || level === "ERROR") {
    return level;
  }
  return "INFO"; // デフォルトはINFO
}

/**
 * ログレベルの数値変換
 */
function getLogLevelValue(level: LogLevel): number {
  switch (level) {
    case "DEBUG":
      return 0;
    case "INFO":
      return 1;
    case "ERROR":
      return 2;
  }
}

/**
 * 現在時刻のタイムスタンプを取得する
 */
function getTimestamp(): string {
  return new Date().toISOString();
}

/**
 * ログを出力すべきか判定する
 */
function shouldLog(messageLevel: LogLevel): boolean {
  const currentLevel = getCurrentLogLevel();
  return getLogLevelValue(messageLevel) >= getLogLevelValue(currentLevel);
}

/**
 * INFOレベルのログを出力する
 *
 * @param message - ログメッセージ
 *
 * @example
 * ```ts
 * logInfo("処理を開始しました");
 * // [2025-01-15T12:34:56.789Z] INFO: 処理を開始しました
 * ```
 */
export function logInfo(message: string): void {
  if (shouldLog("INFO")) {
    console.log(`[${getTimestamp()}] INFO: ${message}`);
  }
}

/**
 * ERRORレベルのログを出力する
 *
 * @param message - エラーメッセージ
 * @param error - エラーオブジェクト（オプション）
 *
 * @example
 * ```ts
 * try {
 *   // 何か処理
 * } catch (error) {
 *   logError("処理に失敗しました", error);
 * }
 * ```
 */
export function logError(message: string, error?: Error): void {
  if (shouldLog("ERROR")) {
    console.error(`[${getTimestamp()}] ERROR: ${message}`);
    if (error && error.stack) {
      console.error(error.stack);
    }
  }
}

/**
 * DEBUGレベルのログを出力する
 *
 * @param message - デバッグメッセージ
 *
 * @example
 * ```ts
 * logDebug("変数の値: " + JSON.stringify(data));
 * // LOG_LEVEL=DEBUG の場合のみ出力される
 * ```
 */
export function logDebug(message: string): void {
  if (shouldLog("DEBUG")) {
    console.log(`[${getTimestamp()}] DEBUG: ${message}`);
  }
}
