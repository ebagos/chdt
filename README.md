# CHDT (Check Duplicate Tool)

重複ファイルを検出・削除するCLIツール

## 概要

CHDTは、指定されたディレクトリ内の重複ファイルを検出し、ファイル名のプレフィックスでグループ化して、最適なファイル（最大サイズ・最新更新日時）を残してそれ以外を削除するツールです。

### 主な機能

- ファイル名のプレフィックスによる重複ファイルのグループ化
- 最適なファイルの自動選択（サイズ優先、次に更新日時）
- ドライランモード（デフォルト）で安全に確認
- 詳細なログ出力
- UTF-8ファイル名対応
- シンボリックリンクのスキップ

## インストール

### Denoのインストール

CHDTはDenoランタイムを使用します。Denoがインストールされていない場合：

```bash
# macOS / Linux
curl -fsSL https://deno.land/install.sh | sh

# Windows (PowerShell)
irm https://deno.land/install.ps1 | iex
```

### CHDTのインストール

```bash
# リポジトリをクローン
git clone https://github.com/yourusername/chdt.git
cd chdt

# ビルド（オプション）
deno task build
```

## 使用方法

### 1. 設定ファイルの作成

`config.json`を作成します：

```json
{
  "directories": [
    "./photos",
    "./documents"
  ],
  "compareLength": 5
}
```

- `directories`: スキャン対象のディレクトリ（配列）
- `compareLength`: ファイル名の先頭から比較する文字数

### 2. ドライランモードで確認

```bash
deno run --allow-read --allow-write --allow-env src/main.ts --config config.json
```

または、ビルド済みバイナリを使用：

```bash
./chdt --config config.json
```

### 3. 実際に削除を実行

```bash
deno run --allow-read --allow-write --allow-env src/main.ts --config config.json --execute
```

または：

```bash
./chdt --config config.json --execute
```

## コマンドラインオプション

```
使用方法:
  chdt [オプション]

オプション:
  -c, --config <path>      設定ファイルのパス (デフォルト: ./config.json)
  -e, --execute            実際にファイルを削除する (デフォルト: ドライラン)
  -l, --log-level <level>  ログレベル: DEBUG, INFO, ERROR (デフォルト: INFO)
  -h, --help               ヘルプメッセージを表示
  -v, --version            バージョン情報を表示
```

## 使用例

### 基本的な使用

```bash
# ドライランで確認
chdt --config ./config.json

# 実際に削除
chdt --config ./config.json --execute
```

### ログレベルの変更

```bash
# DEBUGログで詳細情報を表示
chdt --config ./config.json --log-level DEBUG

# ERRORログのみ表示
chdt --config ./config.json --log-level ERROR
```

### 異なる設定ファイルの使用

```bash
chdt --config ./my-custom-config.json
```

## ファイル選択ロジック

各グループから保持するファイルは以下の基準で選択されます：

1. **サイズが最大のファイル**
2. サイズが同じ場合は**更新日時が最新のファイル**
3. それも同じ場合は**パスの辞書順で最初のファイル**

### 例

```
グループ "photo_":
  - photo_001.jpg (1.5 MB, 2023-01-01) ← 削除
  - photo_002.jpg (2.0 MB, 2023-01-02) ← 保持（最大サイズ）
  - photo_003.jpg (1.8 MB, 2023-01-03) ← 削除
```

## 開発

### テストの実行

```bash
# 全テストを実行
deno task test

# カバレッジ付きでテストを実行
deno task test:coverage

# カバレッジレポートを表示
deno task coverage
```

### ビルド

```bash
# すべてのプラットフォーム向けにビルド
deno task build
```

ビルド成果物は`build/`ディレクトリに出力されます：

- `chdt-linux` (Linux x86_64)
- `chdt-macos` (macOS x86_64)
- `chdt-macos-arm` (macOS ARM64)
- `chdt-windows.exe` (Windows x86_64)

### コード品質

```bash
# フォーマット
deno task fmt

# Lint
deno task lint

# 型チェック
deno task check
```

## プロジェクト構成

```
chdt/
├── src/
│   ├── cli/           # CLIインターフェース
│   │   ├── parser.ts
│   │   ├── formatter.ts
│   │   └── help.ts
│   ├── config/        # 設定関連
│   │   ├── loader.ts
│   │   └── validator.ts
│   ├── core/          # コアロジック
│   │   ├── scanner.ts
│   │   ├── grouper.ts
│   │   ├── selector.ts
│   │   └── executor.ts
│   ├── models/        # 型定義
│   │   ├── file-info.ts
│   │   ├── config.ts
│   │   └── result.ts
│   ├── utils/         # ユーティリティ
│   │   ├── file-system.ts
│   │   ├── comparator.ts
│   │   └── logger.ts
│   └── main.ts        # エントリーポイント
├── tests/
│   ├── unit/          # ユニットテスト
│   └── integration/   # 統合テスト
├── config.json        # 設定ファイル（例）
├── deno.json          # Deno設定
└── README.md
```

## アーキテクチャ

CHDTはパイプラインアーキテクチャを採用しています：

```
Config → Scanner → Grouper → Selector → Executor → Result
```

1. **Config**: 設定ファイルの読み込みと検証
2. **Scanner**: ディレクトリのスキャン
3. **Grouper**: ファイルのグループ化
4. **Selector**: 最適ファイルの選択
5. **Executor**: 削除の実行/ドライラン
6. **Result**: 結果の整形と表示

詳細は`.spec-workflow/steering/`を参照してください。

## 技術スタック

- **ランタイム**: Deno 1.x
- **言語**: TypeScript (strict mode)
- **テスト**: Deno標準テストフレームワーク
- **依存関係**: Deno標準ライブラリのみ

## ライセンス

MIT License

## 貢献

プルリクエストを歓迎します！

1. このリポジトリをフォーク
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add some amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 作者

Your Name

## サポート

問題が発生した場合は、GitHubのIssuesで報告してください。
