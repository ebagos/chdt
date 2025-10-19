import { parseArgs } from "@/cli/parser.ts";
import { formatSummary } from "@/cli/formatter.ts";
import { showHelp, showVersion } from "@/cli/help.ts";
import { loadConfig } from "@/config/loader.ts";
import { validateConfig } from "@/config/validator.ts";
import { scanDirectory } from "@/core/scanner.ts";
import { groupByPrefix } from "@/core/grouper.ts";
import { selectBestFiles } from "@/core/selector.ts";
import { executeDelete } from "@/core/executor.ts";
import { logError, logInfo } from "@/utils/logger.ts";
import type { FileGroup } from "@/models/result.ts";
import type { FileInfo } from "@/models/file-info.ts";

/**
 * メインエントリーポイント
 * パイプラインアーキテクチャに従って処理を実行
 */
async function main(): Promise<void> {
  try {
    // 1. コマンドライン引数のパース
    const options = parseArgs(Deno.args);

    // LOG_LEVEL環境変数を設定
    Deno.env.set("LOG_LEVEL", options.logLevel);

    // --help または --version が指定されている場合
    if (options.help) {
      showHelp();
      Deno.exit(0);
    }

    if (options.version) {
      showVersion();
      Deno.exit(0);
    }

    logInfo("=== CHDT (Check Duplicate Tool) 起動 ===");

    // 2. 設定ファイルの読み込み
    logInfo(`設定ファイル読み込み: ${options.configPath}`);
    const config = await loadConfig(options.configPath);

    // 3. 設定の検証
    logInfo("設定の検証中...");
    validateConfig(config);

    // 4. ディレクトリのスキャン
    logInfo("ディレクトリスキャン開始...");
    const allFiles: FileInfo[] = [];

    for (const dir of config.directories) {
      logInfo(`スキャン中: ${dir}`);
      const files = await scanDirectory(dir);
      allFiles.push(...files);
    }

    logInfo(`合計 ${allFiles.length} ファイルを検出`);

    if (allFiles.length === 0) {
      logInfo("処理対象のファイルが見つかりませんでした");
      Deno.exit(0);
    }

    // 5. ファイルのグループ化
    logInfo("ファイルをグループ化中...");
    const groups = groupByPrefix(allFiles, config.compareLength);
    logInfo(`${groups.size} グループを検出`);

    if (groups.size === 0) {
      logInfo("重複ファイルのグループが見つかりませんでした");
      Deno.exit(0);
    }

    // 6. 最適ファイルの選択
    logInfo("各グループから保持するファイルを選択中...");
    const selectedFiles = selectBestFiles(groups);

    // 7. FileGroupの構築
    const fileGroups: FileGroup[] = [];
    for (const [prefix, files] of groups.entries()) {
      const kept = selectedFiles.find((f) =>
        files.some((gf) => gf.path === f.path)
      );

      if (!kept) {
        logError(`エラー: グループ "${prefix}" の保持ファイルが見つかりません`);
        continue;
      }

      const toDelete = files.filter((f) => f.path !== kept.path);

      fileGroups.push({
        prefix,
        files,
        kept,
        toDelete,
      });
    }

    // 8. 削除の実行/ドライラン
    const mode = options.execute ? "実行" : "ドライラン";
    logInfo(`${mode}モードで処理を開始...`);

    const result = await executeDelete(fileGroups, !options.execute);

    // 9. 結果の表示
    console.log("\n" + formatSummary(result));

    // 終了コードの設定
    if (result.failedCount > 0) {
      logError(`${result.failedCount} ファイルの削除に失敗しました`);
      Deno.exit(1);
    }

    logInfo("処理が正常に完了しました");
    Deno.exit(0);
  } catch (error) {
    // エラーハンドリング
    const message = error instanceof Error ? error.message : String(error);
    logError(`エラーが発生しました: ${message}`);

    if (error instanceof Error && error.stack) {
      logError(`スタックトレース:\n${error.stack}`);
    }

    Deno.exit(1);
  }
}

// メイン関数を実行
if (import.meta.main) {
  await main();
}
