# Design Document

## Overview

重複ファイル削除ツール(CHDT)は、パイプラインアーキテクチャに基づいた関数型プログラミングスタイルのCLIツールです。各処理段階(設定読み込み → ファイルスキャン → グループ化 → 選択 → 実行)を純粋関数として実装し、副作用を分離することで、テスト容易性と保守性を確保します。

本設計は、Deno標準ライブラリのみを使用し、外部依存を排除することで、セキュリティリスクを最小化します。すべてのモジュールは単一責任の原則に従い、明確な依存関係の方向性を持ちます。

## Steering Document Alignment

### Technical Standards (tech.md)

本設計は以下のtech.mdの技術標準に準拠します:

- **関数型プログラミング**: 純粋関数、不変性、高階関数、関数合成を活用
- **パイプラインアーキテクチャ**: データフロー型の処理(Config読み込み → ファイル情報収集 → グループ化 → フィルタリング → 削除実行/ドライラン)
- **Deno標準ライブラリのみ**: `std/fs`, `std/path`, `std/flags`, `std/log`を使用
- **パフォーマンス要件**: 10,000ファイル/5秒以内、メモリ最大100MB
- **セキュリティ**: 明示的なパーミッション、シンボリックリンク対策、パス検証

### Project Structure (structure.md)

本実装は以下のstructure.mdの構造規約に従います:

- **ディレクトリ構成**:
  - `src/models/`: 型定義(他に依存しない)
  - `src/config/`: 設定管理
  - `src/core/`: ビジネスロジック(純粋関数)
  - `src/utils/`: 汎用ユーティリティ
  - `src/cli/`: CLIインターフェース
  - `src/main.ts`: エントリーポイント

- **命名規則**: ファイル名はkebab-case、型はPascalCase、関数はcamelCase、定数はUPPER_SNAKE_CASE

- **依存関係の方向**: CLI → Core → Models、Utils ← Core、Config → Models

## Code Reuse Analysis

本プロジェクトは新規実装のため、既存コードの再利用はありませんが、以下のDeno標準ライブラリを活用します:

### Existing Components to Leverage

- **Deno.readDir / Deno.stat**: ファイルシステム情報の取得に使用
- **std/path**: クロスプラットフォームなパス操作に使用
- **std/flags**: コマンドライン引数のパースに使用
- **std/log**: 構造化ログ出力に使用
- **Deno.remove**: ファイル削除に使用

### Integration Points

本ツールは単独で動作するCLIアプリケーションのため、外部システムとの統合はありません。将来的な拡張として以下を検討:

- **CI/CDパイプライン**: GitHub Actionsでの定期実行
- **クラウドストレージ**: S3/GCS APIとの統合(Phase 3)

## Architecture

本システムは**パイプラインアーキテクチャ**と**関数型プログラミング**を組み合わせた設計です。各処理段階は独立した純粋関数として実装され、データは一方向に流れます。

### Modular Design Principles

- **Single File Responsibility**: 各ファイルは単一の機能のみを担当
  - `scanner.ts`: ファイルスキャンのみ
  - `grouper.ts`: グループ化のみ
  - `selector.ts`: ファイル選択のみ

- **Component Isolation**: 小さな、焦点を絞ったコンポーネント
  - コアロジック(純粋関数)と副作用(I/O)を分離
  - 各関数は50行以内を目標

- **Service Layer Separation**:
  - データアクセス層: `utils/file-system.ts`(副作用あり)
  - ビジネスロジック層: `core/*`(純粋関数)
  - プレゼンテーション層: `cli/*`(フォーマット、出力)

- **Utility Modularity**: 単一目的のユーティリティ
  - `comparator.ts`: 比較関数のみ
  - `logger.ts`: ロギングのみ

### データフロー図

```mermaid
graph TD
    A[CLI Entry Point] --> B[Config Loader]
    B --> C[Config Validator]
    C --> D[File Scanner]
    D --> E[File Grouper]
    E --> F[File Selector]
    F --> G{Mode?}
    G -->|Dry Run| H[Dry Run Reporter]
    G -->|Execute| I[File Executor]
    H --> J[CLI Formatter]
    I --> J
    J --> K[Exit]
```

### モジュール依存関係図

```mermaid
graph TD
    CLI[cli/parser.ts<br/>cli/formatter.ts] --> Core[core/scanner.ts<br/>core/grouper.ts<br/>core/selector.ts<br/>core/executor.ts]
    Core --> Models[models/file-info.ts<br/>models/config.ts<br/>models/result.ts]
    Utils[utils/file-system.ts<br/>utils/logger.ts<br/>utils/comparator.ts] --> Models
    Core --> Utils
    Config[config/loader.ts<br/>config/validator.ts] --> Models
    CLI --> Config
```

## Components and Interfaces

### Component 1: Config Loader (`src/config/loader.ts`)

- **Purpose:** config.jsonファイルを読み込み、パースする
- **Interfaces:**
  ```typescript
  export async function loadConfig(path: string): Promise<Config>;
  ```
- **Dependencies:** `models/config.ts`, Deno.readTextFile
- **Reuses:** Deno標準API
- **Implementation:**
  - ファイル存在チェック
  - JSON.parseでパース
  - エラー時は詳細なエラーメッセージをthrow

### Component 2: Config Validator (`src/config/validator.ts`)

- **Purpose:** 設定ファイルの内容を検証する(純粋関数)
- **Interfaces:**
  ```typescript
  export function validateConfig(config: unknown): Config;
  ```
- **Dependencies:** `models/config.ts`
- **Reuses:** なし
- **Implementation:**
  - `directories`が配列であることを確認
  - `compareLength`が正の整数であることを確認
  - 型ガードを使用してConfigを返す
  - 検証失敗時はValidationErrorをthrow

### Component 3: File Scanner (`src/core/scanner.ts`)

- **Purpose:** ディレクトリを再帰的にスキャンしてファイル情報を収集
- **Interfaces:**
  ```typescript
  export async function scanDirectory(dirPath: string): Promise<FileInfo[]>;
  ```
- **Dependencies:** `models/file-info.ts`, `utils/file-system.ts`
- **Reuses:** Deno.readDir, Deno.stat, std/path
- **Implementation:**
  - 再帰的にディレクトリをウォーク
  - 各ファイルのstat情報を取得
  - シンボリックリンクは追跡しない(無限ループ防止)
  - アクセスエラーは警告ログを出力して継続

### Component 4: File Grouper (`src/core/grouper.ts`)

- **Purpose:** ファイル名のプレフィックスでグループ化(純粋関数)
- **Interfaces:**
  ```typescript
  export function groupByPrefix(
    files: FileInfo[],
    compareLength: number,
  ): Map<string, FileInfo[]>;
  ```
- **Dependencies:** `models/file-info.ts`
- **Reuses:** なし
- **Implementation:**
  - ファイル名から先頭N文字を抽出
  - Mapでグループ化
  - 1ファイルのみのグループは除外

### Component 5: File Selector (`src/core/selector.ts`)

- **Purpose:** 各グループから保持ファイルを選択(純粋関数)
- **Interfaces:**
  ```typescript
  export function selectBestFile(files: FileInfo[]): FileInfo;
  export function selectBestFiles(groups: Map<string, FileInfo[]>): FileInfo[];
  ```
- **Dependencies:** `models/file-info.ts`, `utils/comparator.ts`
- **Reuses:** なし
- **Implementation:**
  - サイズ降順でソート
  - 同一サイズなら更新日時降順
  - 先頭要素を選択

### Component 6: File Executor (`src/core/executor.ts`)

- **Purpose:** ファイル削除を実行またはドライラン
- **Interfaces:**
  ```typescript
  export async function executeDelete(
    filesToDelete: FileInfo[],
    isDryRun: boolean,
  ): Promise<ExecutionResult>;
  ```
- **Dependencies:** `models/file-info.ts`, `models/result.ts`, `utils/file-system.ts`, `utils/logger.ts`
- **Reuses:** Deno.remove
- **Implementation:**
  - ドライランモードではログのみ出力
  - 実行モードでは各ファイルを削除
  - 削除成功/失敗をカウント
  - ExecutionResultを返す

### Component 7: CLI Parser (`src/cli/parser.ts`)

- **Purpose:** コマンドライン引数をパースする
- **Interfaces:**
  ```typescript
  export function parseArgs(args: string[]): CliOptions;
  ```
- **Dependencies:** `models/config.ts`, std/flags
- **Reuses:** std/flags
- **Implementation:**
  - `--config`, `--execute`, `--help`, `--version`, `--log-level`をパース
  - デフォルト値を設定
  - CliOptionsを返す

### Component 8: CLI Formatter (`src/cli/formatter.ts`)

- **Purpose:** 出力を整形する
- **Interfaces:**
  ```typescript
  export function formatFileInfo(file: FileInfo): string;
  export function formatGroup(prefix: string, files: FileInfo[]): string;
  export function formatSummary(result: ExecutionResult): string;
  ```
- **Dependencies:** `models/file-info.ts`, `models/result.ts`
- **Reuses:** なし
- **Implementation:**
  - ファイルサイズを人間が読める形式に変換(KB, MB, GB)
  - 日時をISO形式で表示
  - グループごとに見やすく整形

### Component 9: Logger (`src/utils/logger.ts`)

- **Purpose:** 構造化ログを出力
- **Interfaces:**
  ```typescript
  export function logInfo(message: string): void;
  export function logError(message: string, error?: Error): void;
  export function logDebug(message: string): void;
  ```
- **Dependencies:** std/log
- **Reuses:** std/log
- **Implementation:**
  - ログレベルに応じた出力
  - タイムスタンプ付き
  - エラーはスタックトレース含む

### Component 10: File System Utilities (`src/utils/file-system.ts`)

- **Purpose:** ファイルシステム操作のラッパー
- **Interfaces:**
  ```typescript
  export async function exists(path: string): Promise<boolean>;
  export async function isDirectory(path: string): Promise<boolean>;
  export async function deleteFile(path: string): Promise<void>;
  ```
- **Dependencies:** Deno.stat, Deno.remove
- **Reuses:** Deno標準API
- **Implementation:**
  - エラーハンドリングを統一
  - 存在確認、ディレクトリ判定、削除を提供

### Component 11: Comparator (`src/utils/comparator.ts`)

- **Purpose:** ファイル比較関数(純粋関数)
- **Interfaces:**
  ```typescript
  export function compareBySize(a: FileInfo, b: FileInfo): number;
  export function compareByMtime(a: FileInfo, b: FileInfo): number;
  export function compareBySizeThenMtime(a: FileInfo, b: FileInfo): number;
  ```
- **Dependencies:** `models/file-info.ts`
- **Reuses:** なし
- **Implementation:**
  - サイズ比較: 降順
  - 更新日時比較: 降順
  - 複合比較: サイズ優先、次に更新日時

## Data Models

### FileInfo (`src/models/file-info.ts`)

```typescript
/**
 * ファイル情報を表す型
 */
export interface FileInfo {
  /** ファイルの絶対パス */
  path: string;

  /** ファイル名(拡張子含む) */
  name: string;

  /** ファイルサイズ(バイト) */
  size: number;

  /** 最終更新日時 */
  mtime: Date;

  /** プレフィックス(グループ化用、後で追加される可能性) */
  prefix?: string;
}
```

### Config (`src/models/config.ts`)

```typescript
/**
 * 設定ファイルのスキーマ
 */
export interface Config {
  /** スキャン対象のディレクトリパス配列 */
  directories: string[];

  /** ファイル名の先頭から比較する文字数 */
  compareLength: number;
}

/**
 * CLIオプション
 */
export interface CliOptions {
  /** 設定ファイルのパス */
  configPath: string;

  /** 実削除モードフラグ */
  execute: boolean;

  /** ログレベル */
  logLevel: "DEBUG" | "INFO" | "ERROR";

  /** ヘルプ表示フラグ */
  help: boolean;

  /** バージョン表示フラグ */
  version: boolean;
}
```

### ExecutionResult (`src/models/result.ts`)

```typescript
/**
 * グループ情報
 */
export interface FileGroup {
  /** プレフィックス */
  prefix: string;

  /** グループ内のすべてのファイル */
  files: FileInfo[];

  /** 保持されるファイル */
  kept: FileInfo;

  /** 削除対象ファイル */
  toDelete: FileInfo[];
}

/**
 * 実行結果
 */
export interface ExecutionResult {
  /** すべてのグループ */
  groups: FileGroup[];

  /** 削除成功したファイル数 */
  deletedCount: number;

  /** 削除失敗したファイル数 */
  failedCount: number;

  /** 解放されたストレージ容量(バイト) */
  freedSpace: number;

  /** ドライランモードかどうか */
  isDryRun: boolean;

  /** エラーリスト */
  errors: Array<{ path: string; error: string }>;
}
```

## Error Handling

### Error Scenarios

1. **設定ファイルが存在しない**
   - **Handling:** `loadConfig`でDeno.errors.NotFoundをキャッチし、カスタムエラーメッセージをthrow
   - **User Impact:** 「設定ファイルが見つかりません: <パス>。デフォルトの config.json を作成してください。」と表示し、終了コード1で終了

2. **設定ファイルのJSON形式が不正**
   - **Handling:** `loadConfig`でJSON.parse例外をキャッチし、エラーメッセージをthrow
   - **User Impact:** 「設定ファイルの形式が不正です: <エラー詳細>」と表示し、終了コード1で終了

3. **設定内容の検証失敗**
   - **Handling:** `validateConfig`でValidationErrorをthrow(具体的な検証エラー内容を含む)
   - **User Impact:** 「設定検証エラー: directories は配列である必要があります」などの具体的なメッセージを表示し、終了コード1で終了

4. **ディレクトリが存在しない**
   - **Handling:** `scanDirectory`開始前に存在確認、存在しなければエラー
   - **User Impact:** 「ディレクトリが存在しません: <パス>」と表示し、終了コード1で終了

5. **ディレクトリへのアクセス権限がない**
   - **Handling:** `scanDirectory`でDeno.errors.PermissionDeniedをキャッチ、警告ログを出力して次のディレクトリへ
   - **User Impact:** 「警告: アクセス拒否 - <パス>」と表示し、処理を継続

6. **ファイル削除に失敗**
   - **Handling:** `executeDelete`で各削除操作をtry-catchし、エラーをExecutionResult.errorsに記録
   - **User Impact:** 「削除失敗: <パス> - <理由>」とログ出力、最終サマリーで失敗数を表示、終了コード1で終了

7. **シンボリックリンクによる無限ループ**
   - **Handling:** `scanDirectory`でシンボリックリンクを検出したら追跡しない
   - **User Impact:** デバッグログに「シンボリックリンクをスキップ: <パス>」と記録

8. **メモリ不足(大規模ファイルセット)**
   - **Handling:** 現バージョンでは対応なし。将来的にストリーミング処理を実装
   - **User Impact:** プロセスがクラッシュする可能性あり。ドキュメントで推奨上限を明記

## Testing Strategy

### Unit Testing

- **対象:** すべての純粋関数(core/*, utils/comparator.ts)
- **アプローチ:**
  - 各関数に対して入力値と期待出力値をテスト
  - エッジケース(空配列、null、境界値)をカバー
  - モックやスタブは不要(純粋関数のため)

- **主要テストケース:**
  - `groupByPrefix`: 空配列、1ファイル、複数グループ、同一プレフィックス
  - `selectBestFile`: サイズ比較、更新日時比較、同一ケース
  - `validateConfig`: 正常系、各フィールドの異常系
  - `compareBySizeThenMtime`: すべての比較パターン

### Integration Testing

- **対象:** モジュール間の連携(Config → Scanner → Grouper → Selector)
- **アプローチ:**
  - テスト用の一時ディレクトリとファイルを作成
  - 実際のファイルシステムを使用した統合テスト
  - テスト後はクリーンアップ

- **主要テストケース:**
  - 設定読み込み → ファイルスキャン → グループ化 → 選択の一連のフロー
  - エラーハンドリング(存在しないディレクトリ、アクセス拒否)
  - ドライランモードと実行モードの違い

### End-to-End Testing

- **対象:** CLIからの全体フロー
- **アプローチ:**
  - 実際のコマンドライン引数でプロセスを起動
  - 標準出力/標準エラーをキャプチャ
  - 終了コードを検証
  - ファイルシステムの変更を検証

- **主要テストシナリオ:**
  1. **ドライラン成功シナリオ:**
     - サンプルファイルと設定を用意
     - `chdt`を引数なしで実行
     - 削除対象が表示されること
     - ファイルが実際には削除されないこと
     - 終了コード0

  2. **実削除成功シナリオ:**
     - サンプルファイルと設定を用意
     - `chdt --execute`を実行
     - 削除対象が削除されること
     - 保持ファイルが残ること
     - 終了コード0

  3. **設定ファイルエラーシナリオ:**
     - 不正な設定ファイルを用意
     - `chdt`を実行
     - エラーメッセージが表示されること
     - 終了コード1

  4. **ヘルプ表示シナリオ:**
     - `chdt --help`を実行
     - 使用方法が表示されること
     - 終了コード0

  5. **複数ディレクトリシナリオ:**
     - 複数ディレクトリを設定
     - すべてのディレクトリがスキャンされること
     - グループ化が正しく動作すること

### テストカバレッジ目標

- **全体カバレッジ**: 80%以上
- **コアロジック**: 95%以上(core/*, config/validator.ts)
- **ユーティリティ**: 90%以上(utils/*)
- **CLIインターフェース**: 70%以上(cli/*)

### テスト実行コマンド

```bash
# すべてのテスト実行
deno test

# カバレッジ付き
deno test --coverage=coverage

# カバレッジレポート生成
deno coverage coverage --lcov > coverage.lcov
```
