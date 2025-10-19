import type { Config } from "@/models/config.ts";

/**
 * バリデーションエラー
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/**
 * 設定を検証する（純粋関数）
 *
 * @param config - 検証対象の設定（unknown型）
 * @returns 検証済みのConfig型
 * @throws {ValidationError} 検証に失敗した場合
 *
 * @example
 * ```ts
 * const config = validateConfig({ directories: ["./data"], compareLength: 10 });
 * ```
 */
export function validateConfig(config: unknown): Config {
  // null または undefined チェック
  if (config == null || typeof config !== "object") {
    throw new ValidationError("設定はオブジェクトである必要があります");
  }

  const cfg = config as Record<string, unknown>;

  // directories フィールドの検証
  if (!("directories" in cfg)) {
    throw new ValidationError("directories フィールドが必要です");
  }

  if (!Array.isArray(cfg.directories)) {
    throw new ValidationError("directories は配列である必要があります");
  }

  if (cfg.directories.length === 0) {
    throw new ValidationError(
      "directories は少なくとも1つのディレクトリを含む必要があります",
    );
  }

  for (let i = 0; i < cfg.directories.length; i++) {
    if (typeof cfg.directories[i] !== "string") {
      throw new ValidationError(
        `directories[${i}] は文字列である必要があります`,
      );
    }
  }

  // compareLength フィールドの検証
  if (!("compareLength" in cfg)) {
    throw new ValidationError("compareLength フィールドが必要です");
  }

  if (typeof cfg.compareLength !== "number") {
    throw new ValidationError("compareLength は数値である必要があります");
  }

  if (!Number.isInteger(cfg.compareLength)) {
    throw new ValidationError("compareLength は整数である必要があります");
  }

  if (cfg.compareLength <= 0) {
    throw new ValidationError("compareLength は正の整数である必要があります");
  }

  // 検証済みのConfigを返す
  return {
    directories: cfg.directories as string[],
    compareLength: cfg.compareLength,
  };
}
