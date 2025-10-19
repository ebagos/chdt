import type { ExecutionResult, FileGroup } from "@/models/result.ts";
import { deleteFile } from "@/utils/file-system.ts";
import { logError, logInfo } from "@/utils/logger.ts";

/**
 * ファイル削除を実行またはドライランする
 *
 * @param groups - ファイルグループ（保持ファイルと削除対象ファイルを含む）
 * @param isDryRun - ドライランモードフラグ
 * @returns 実行結果
 *
 * @example
 * ```ts
 * const result = await executeDelete(groups, true);
 * console.log(`[DRY RUN] ${result.deletedCount} ファイルを削除予定`);
 * ```
 */
export async function executeDelete(
  groups: FileGroup[],
  isDryRun: boolean,
): Promise<ExecutionResult> {
  const result: ExecutionResult = {
    groups,
    deletedCount: 0,
    failedCount: 0,
    freedSpace: 0,
    isDryRun,
    errors: [],
  };

  const mode = isDryRun ? "[DRY RUN]" : "[EXECUTE]";

  for (const group of groups) {
    logInfo(
      `${mode} グループ "${group.prefix}": 保持 ${group.kept.name}, 削除 ${group.toDelete.length} ファイル`,
    );

    for (const file of group.toDelete) {
      if (isDryRun) {
        // ドライランモードではログのみ出力
        logInfo(
          `${mode} 削除予定: ${file.path} (${formatSize(file.size)})`,
        );
        result.deletedCount++;
        result.freedSpace += file.size;
      } else {
        // 実削除モード
        try {
          await deleteFile(file.path);
          logInfo(`${mode} 削除成功: ${file.path} (${formatSize(file.size)})`);
          result.deletedCount++;
          result.freedSpace += file.size;
        } catch (error) {
          const message = error instanceof Error
            ? error.message
            : String(error);
          logError(`${mode} 削除失敗: ${file.path} - ${message}`);
          result.failedCount++;
          result.errors.push({
            path: file.path,
            error: message,
          });
        }
      }
    }
  }

  return result;
}

/**
 * ファイルサイズを人間が読みやすい形式にフォーマットする
 *
 * @param bytes - バイト数
 * @returns フォーマットされた文字列
 */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
