import type { FileInfo } from "@/models/file-info.ts";

/**
 * ファイルサイズで比較する（降順）
 *
 * @param a - 比較対象のファイル1
 * @param b - 比較対象のファイル2
 * @returns a > b なら -1, a < b なら 1, a === b なら 0
 *
 * @example
 * ```ts
 * const sorted = files.sort(compareBySize);
 * // サイズの大きい順にソートされる
 * ```
 */
export function compareBySize(a: FileInfo, b: FileInfo): number {
  if (a.size > b.size) return -1;
  if (a.size < b.size) return 1;
  return 0;
}

/**
 * 最終更新日時で比較する（降順：新しい順）
 *
 * @param a - 比較対象のファイル1
 * @param b - 比較対象のファイル2
 * @returns a > b なら -1, a < b なら 1, a === b なら 0
 *
 * @example
 * ```ts
 * const sorted = files.sort(compareByMtime);
 * // 更新日時の新しい順にソートされる
 * ```
 */
export function compareByMtime(a: FileInfo, b: FileInfo): number {
  const aTime = a.mtime.getTime();
  const bTime = b.mtime.getTime();

  if (aTime > bTime) return -1;
  if (aTime < bTime) return 1;
  return 0;
}

/**
 * サイズ優先、次に更新日時で比較する（降順）
 *
 * サイズが大きいほうを優先、サイズが同じ場合は更新日時が新しいほうを優先、
 * それも同じ場合はパスの辞書順（昇順）で比較する
 *
 * @param a - 比較対象のファイル1
 * @param b - 比較対象のファイル2
 * @returns 比較結果 (-1, 0, 1)
 *
 * @example
 * ```ts
 * const sorted = files.sort(compareBySizeThenMtime);
 * // サイズが大きい順、同じなら更新日時が新しい順にソートされる
 * ```
 */
export function compareBySizeThenMtime(a: FileInfo, b: FileInfo): number {
  // まずサイズで比較
  const sizeCompare = compareBySize(a, b);
  if (sizeCompare !== 0) {
    return sizeCompare;
  }

  // サイズが同じなら更新日時で比較
  const mtimeCompare = compareByMtime(a, b);
  if (mtimeCompare !== 0) {
    return mtimeCompare;
  }

  // それも同じならパスの辞書順（昇順）
  if (a.path < b.path) return -1;
  if (a.path > b.path) return 1;
  return 0;
}
