import type { FileInfo } from "@/models/file-info.ts";
import type { ExecutionResult, FileGroup } from "@/models/result.ts";

/**
 * ファイルサイズを人間が読みやすい形式にフォーマットする
 *
 * @param bytes - バイト数
 * @returns フォーマットされた文字列（B/KB/MB/GB）
 */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * 日時をISO 8601形式にフォーマットする
 *
 * @param date - 日時オブジェクト
 * @returns ISO 8601形式の文字列
 */
function formatDate(date: Date): string {
  return date.toISOString();
}

/**
 * ファイル情報を整形して表示用文字列に変換する（純粋関数）
 *
 * @param file - ファイル情報
 * @returns 整形されたファイル情報文字列
 *
 * @example
 * ```ts
 * const file: FileInfo = {
 *   path: "/path/to/file.jpg",
 *   name: "file.jpg",
 *   size: 1024000,
 *   mtime: new Date("2023-01-01T12:00:00Z"),
 * };
 * console.log(formatFileInfo(file));
 * // "file.jpg (1000.00 KB, 2023-01-01T12:00:00.000Z)"
 * ```
 */
export function formatFileInfo(file: FileInfo): string {
  return `${file.name} (${formatSize(file.size)}, ${formatDate(file.mtime)})`;
}

/**
 * ファイルグループを整形して表示用文字列に変換する（純粋関数）
 *
 * @param group - ファイルグループ
 * @returns 整形されたグループ情報文字列
 *
 * @example
 * ```ts
 * const group: FileGroup = {
 *   prefix: "photo",
 *   files: [file1, file2, file3],
 *   kept: file1,
 *   toDelete: [file2, file3],
 * };
 * console.log(formatGroup(group));
 * // "グループ: photo"
 * // "  保持: file1.jpg (1.00 MB, ...)"
 * // "  削除: 2 ファイル"
 * // "    - file2.jpg (500.00 KB, ...)"
 * // "    - file3.jpg (300.00 KB, ...)"
 * ```
 */
export function formatGroup(group: FileGroup): string {
  const lines: string[] = [];

  lines.push(`グループ: ${group.prefix}`);
  lines.push(`  保持: ${formatFileInfo(group.kept)}`);
  lines.push(`  削除: ${group.toDelete.length} ファイル`);

  for (const file of group.toDelete) {
    lines.push(`    - ${formatFileInfo(file)}`);
  }

  return lines.join("\n");
}

/**
 * 実行結果のサマリーを整形して表示用文字列に変換する（純粋関数）
 *
 * @param result - 実行結果
 * @returns 整形されたサマリー文字列
 *
 * @example
 * ```ts
 * const result: ExecutionResult = {
 *   groups: [group1, group2],
 *   deletedCount: 5,
 *   failedCount: 1,
 *   freedSpace: 1024000,
 *   isDryRun: true,
 *   errors: [{ path: "/path/to/error.txt", error: "permission denied" }],
 * };
 * console.log(formatSummary(result));
 * // "=== 実行結果サマリー (DRY RUN) ==="
 * // "グループ数: 2"
 * // "削除成功: 5 ファイル"
 * // "削除失敗: 1 ファイル"
 * // "解放容量: 1000.00 KB"
 * ```
 */
export function formatSummary(result: ExecutionResult): string {
  const lines: string[] = [];

  const mode = result.isDryRun ? "DRY RUN" : "EXECUTE";
  lines.push(`=== 実行結果サマリー (${mode}) ===`);
  lines.push(`グループ数: ${result.groups.length}`);
  lines.push(`削除成功: ${result.deletedCount} ファイル`);
  lines.push(`削除失敗: ${result.failedCount} ファイル`);
  lines.push(`解放容量: ${formatSize(result.freedSpace)}`);

  if (result.errors.length > 0) {
    lines.push("");
    lines.push("エラー詳細:");
    for (const error of result.errors) {
      lines.push(`  - ${error.path}: ${error.error}`);
    }
  }

  return lines.join("\n");
}
