import type { Config } from "@/models/config.ts";

/**
 * 設定ファイルを読み込む
 *
 * @param path - 設定ファイルのパス
 * @returns パースされた設定オブジェクト
 * @throws {Deno.errors.NotFound} ファイルが存在しない場合
 * @throws {SyntaxError} JSONパースに失敗した場合
 *
 * @example
 * ```ts
 * const config = await loadConfig("./config.json");
 * console.log(config.directories);
 * ```
 */
export async function loadConfig(path: string): Promise<Config> {
  try {
    const content = await Deno.readTextFile(path);
    const config = JSON.parse(content) as Config;
    return config;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(
        `設定ファイルが見つかりません: ${path}\nデフォルトの config.json を作成してください。`,
      );
    }
    if (error instanceof SyntaxError) {
      throw new Error(
        `設定ファイルの形式が不正です: ${error.message}`,
      );
    }
    throw error;
  }
}
