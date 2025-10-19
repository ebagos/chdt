/**
 * 設定ファイルのスキーマ
 */
export interface Config {
  /** スキャン対象のディレクトリパス配列 */
  directories: string[];

  /** ファイル名の先頭から比較する文字数 */
  compareLength: number;
}

/**
 * CLIオプション
 */
export interface CliOptions {
  /** 設定ファイルのパス */
  configPath: string;

  /** 実削除モードフラグ */
  execute: boolean;

  /** ログレベル */
  logLevel: "DEBUG" | "INFO" | "ERROR";

  /** ヘルプ表示フラグ */
  help: boolean;

  /** バージョン表示フラグ */
  version: boolean;
}
