import type { FileInfo } from "@/models/file-info.ts";
import { compareBySizeThenMtime } from "@/utils/comparator.ts";

/**
 * ファイルグループから最適なファイルを1つ選択する（純粋関数）
 *
 * 選択基準:
 * 1. サイズが最大のファイル
 * 2. サイズが同じ場合は更新日時が最新のファイル
 * 3. それも同じ場合はパスの辞書順で最初のファイル
 *
 * @param files - ファイル情報の配列
 * @returns 選択されたファイル
 * @throws {Error} 空配列の場合
 *
 * @example
 * ```ts
 * const files = [
 *   { size: 100, mtime: new Date("2020-01-01"), ... },
 *   { size: 200, mtime: new Date("2020-01-01"), ... },
 * ];
 * const best = selectBestFile(files);
 * // size: 200 のファイルが選択される
 * ```
 */
export function selectBestFile(files: FileInfo[]): FileInfo {
  if (files.length === 0) {
    throw new Error("空の配列からファイルを選択できません");
  }

  // ソートして最初の要素を返す（元の配列は変更しない）
  const sorted = [...files].sort(compareBySizeThenMtime);
  return sorted[0];
}

/**
 * 各グループから最適なファイルを選択する（純粋関数）
 *
 * @param groups - プレフィックスをキーとしたファイルグループのMap
 * @returns 選択されたファイルの配列
 *
 * @example
 * ```ts
 * const groups = new Map([
 *   ["photo", [file1, file2]],
 *   ["doc", [file3, file4]],
 * ]);
 * const bestFiles = selectBestFiles(groups);
 * // 各グループから1つずつ選択される
 * ```
 */
export function selectBestFiles(
  groups: Map<string, FileInfo[]>,
): FileInfo[] {
  const selected: FileInfo[] = [];

  for (const group of groups.values()) {
    const best = selectBestFile(group);
    selected.push(best);
  }

  return selected;
}
