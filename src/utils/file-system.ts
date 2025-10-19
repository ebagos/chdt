/**
 * ファイルまたはディレクトリが存在するかチェックする
 *
 * @param path - チェック対象のパス
 * @returns 存在する場合true、存在しない場合false
 *
 * @example
 * ```ts
 * const fileExists = await exists("./config.json");
 * if (fileExists) {
 *   console.log("ファイルが存在します");
 * }
 * ```
 */
export async function exists(path: string): Promise<boolean> {
  try {
    await Deno.stat(path);
    return true;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      return false;
    }
    throw error;
  }
}

/**
 * パスがディレクトリかどうかチェックする
 *
 * @param path - チェック対象のパス
 * @returns ディレクトリの場合true、それ以外はfalse
 * @throws パスが存在しない場合やアクセスできない場合はエラー
 *
 * @example
 * ```ts
 * const isDir = await isDirectory("./src");
 * if (isDir) {
 *   console.log("ディレクトリです");
 * }
 * ```
 */
export async function isDirectory(path: string): Promise<boolean> {
  try {
    const stat = await Deno.stat(path);
    return stat.isDirectory;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(`パスが存在しません: ${path}`);
    }
    if (error instanceof Deno.errors.PermissionDenied) {
      throw new Error(`アクセス拒否: ${path}`);
    }
    throw error;
  }
}

/**
 * ファイルを削除する
 *
 * @param path - 削除対象のファイルパス
 * @throws ファイルが存在しない、アクセスできない、またはディレクトリの場合はエラー
 *
 * @example
 * ```ts
 * await deleteFile("./temp.txt");
 * console.log("ファイルを削除しました");
 * ```
 */
export async function deleteFile(path: string): Promise<void> {
  try {
    await Deno.remove(path);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(`削除失敗: ファイルが存在しません - ${path}`);
    }
    if (error instanceof Deno.errors.PermissionDenied) {
      throw new Error(`削除失敗: アクセス拒否 - ${path}`);
    }
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`削除失敗: ${path} - ${message}`);
  }
}
