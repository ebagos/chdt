import type { FileInfo } from "./file-info.ts";

/**
 * グループ情報
 */
export interface FileGroup {
  /** プレフィックス */
  prefix: string;

  /** グループ内のすべてのファイル */
  files: FileInfo[];

  /** 保持されるファイル */
  kept: FileInfo;

  /** 削除対象ファイル */
  toDelete: FileInfo[];
}

/**
 * 実行結果
 */
export interface ExecutionResult {
  /** すべてのグループ */
  groups: FileGroup[];

  /** 削除成功したファイル数 */
  deletedCount: number;

  /** 削除失敗したファイル数 */
  failedCount: number;

  /** 解放されたストレージ容量(バイト) */
  freedSpace: number;

  /** ドライランモードかどうか */
  isDryRun: boolean;

  /** エラーリスト */
  errors: Array<{ path: string; error: string }>;
}
