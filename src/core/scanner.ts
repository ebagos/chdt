import { basename } from "https://deno.land/std@0.210.0/path/mod.ts";
import type { FileInfo } from "@/models/file-info.ts";
import { logDebug, logError } from "@/utils/logger.ts";

/**
 * ディレクトリを再帰的にスキャンしてファイル情報を収集する
 *
 * @param dirPath - スキャン対象のディレクトリパス
 * @returns ファイル情報の配列
 *
 * @example
 * ```ts
 * const files = await scanDirectory("./data");
 * console.log(`Found ${files.length} files`);
 * ```
 */
export async function scanDirectory(dirPath: string): Promise<FileInfo[]> {
  const files: FileInfo[] = [];

  try {
    await scanDirectoryRecursive(dirPath, files);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(`ディレクトリが存在しません: ${dirPath}`);
    }
    if (error instanceof Deno.errors.PermissionDenied) {
      throw new Error(`アクセス拒否: ${dirPath}`);
    }
    throw error;
  }

  logDebug(`スキャン完了: ${files.length} ファイル`);
  return files;
}

/**
 * ディレクトリを再帰的にスキャンする内部関数
 *
 * @param dirPath - スキャン対象のディレクトリパス
 * @param files - ファイル情報を格納する配列
 */
async function scanDirectoryRecursive(
  dirPath: string,
  files: FileInfo[],
): Promise<void> {
  for await (const entry of Deno.readDir(dirPath)) {
    const fullPath = `${dirPath}/${entry.name}`;

    try {
      // シンボリックリンクかチェック
      const lstat = await Deno.lstat(fullPath);
      if (lstat.isSymlink) {
        logDebug(`シンボリックリンクをスキップ: ${fullPath}`);
        continue;
      }

      if (entry.isDirectory) {
        // ディレクトリの場合は再帰的にスキャン
        await scanDirectoryRecursive(fullPath, files);
      } else if (entry.isFile) {
        // ファイルの場合は情報を取得
        const stat = await Deno.stat(fullPath);
        const fileInfo: FileInfo = {
          path: fullPath,
          name: basename(fullPath),
          size: stat.size,
          mtime: stat.mtime || new Date(0),
        };
        files.push(fileInfo);
      }
    } catch (error) {
      // アクセス権限エラーなどは警告を出して継続
      if (error instanceof Deno.errors.PermissionDenied) {
        logError(`警告: アクセス拒否 - ${fullPath}`);
        continue;
      }
      // その他のエラーも警告を出して継続
      const message = error instanceof Error ? error.message : String(error);
      logError(`警告: ファイル情報取得失敗 - ${fullPath}: ${message}`);
      continue;
    }
  }
}
