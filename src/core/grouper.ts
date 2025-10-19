import type { FileInfo } from "@/models/file-info.ts";

/**
 * ファイル名のプレフィックスでグループ化する（純粋関数）
 *
 * @param files - ファイル情報の配列
 * @param compareLength - 比較する文字数
 * @returns プレフィックスをキーとしたファイルグループのMap
 *
 * @example
 * ```ts
 * const files = [
 *   { name: "photo_001.jpg", ... },
 *   { name: "photo_002.jpg", ... },
 *   { name: "doc_001.txt", ... },
 * ];
 * const groups = groupByPrefix(files, 5);
 * // Map { "photo" => [photo_001.jpg, photo_002.jpg], "doc_0" => [doc_001.txt] }
 * ```
 */
export function groupByPrefix(
  files: FileInfo[],
  compareLength: number,
): Map<string, FileInfo[]> {
  const groups = new Map<string, FileInfo[]>();

  for (const file of files) {
    // ファイル名から先頭N文字を抽出（短い場合は全体）
    const prefix = file.name.length <= compareLength
      ? file.name
      : file.name.substring(0, compareLength);

    // グループに追加
    const group = groups.get(prefix);
    if (group) {
      group.push(file);
    } else {
      groups.set(prefix, [file]);
    }
  }

  // 1ファイルのみのグループを除外
  for (const [prefix, group] of groups.entries()) {
    if (group.length === 1) {
      groups.delete(prefix);
    }
  }

  return groups;
}
