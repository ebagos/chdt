/**
 * ヘルプメッセージを表示する
 */
export function showHelp(): void {
  const helpMessage = `
CHDT (Check Duplicate Tool) - 重複ファイル検出・削除ツール

使用方法:
  chdt [オプション]

オプション:
  -c, --config <path>      設定ファイルのパス (デフォルト: ./config.json)
  -e, --execute            実際にファイルを削除する (デフォルト: ドライラン)
  -l, --log-level <level>  ログレベル: DEBUG, INFO, ERROR (デフォルト: INFO)
  -h, --help               このヘルプメッセージを表示
  -v, --version            バージョン情報を表示

説明:
  CHDTは指定されたディレクトリ内の重複ファイルを検出し、
  ファイル名のプレフィックスでグループ化して、最適なファイルを残して
  それ以外を削除するツールです。

  デフォルトではドライランモードで動作し、実際の削除は行いません。
  --execute フラグを指定すると実際にファイルを削除します。

設定ファイル (config.json):
  {
    "directories": ["./path/to/scan"],
    "compareLength": 5
  }

  - directories: スキャン対象のディレクトリ配列
  - compareLength: ファイル名の先頭から比較する文字数

例:
  # ドライランモード（削除しない）
  chdt --config ./my-config.json

  # 実際に削除を実行
  chdt --config ./my-config.json --execute

  # DEBUGログレベルで実行
  chdt --log-level DEBUG

詳細:
  https://github.com/yourusername/chdt
`;

  console.log(helpMessage);
}

/**
 * バージョン情報を表示する
 */
export function showVersion(): void {
  const version = "0.1.0";
  console.log(`CHDT (Check Duplicate Tool) v${version}`);
}
