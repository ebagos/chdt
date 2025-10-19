# Project Structure

## Directory Organization

```
chdt/
├── src/                       # ソースコード
│   ├── main.ts               # エントリーポイント
│   ├── config/               # 設定関連
│   │   ├── loader.ts        # config.json読み込み
│   │   └── validator.ts     # 設定検証
│   ├── core/                 # コアロジック
│   │   ├── scanner.ts       # ファイルスキャン
│   │   ├── grouper.ts       # ファイルグループ化
│   │   ├── selector.ts      # 保持ファイル選択
│   │   └── executor.ts      # 削除実行
│   ├── models/               # 型定義とデータモデル
│   │   ├── file-info.ts     # ファイル情報型
│   │   ├── config.ts        # 設定型定義
│   │   └── result.ts        # 実行結果型
│   ├── utils/                # ユーティリティ関数
│   │   ├── file-system.ts   # ファイルシステム操作
│   │   ├── logger.ts        # ロギング
│   │   └── comparator.ts    # 比較関数
│   └── cli/                  # CLIインターフェース
│       ├── parser.ts        # 引数パース
│       └── formatter.ts     # 出力フォーマット
├── tests/                     # テストファイル
│   ├── unit/                 # ユニットテスト
│   │   ├── core/
│   │   ├── config/
│   │   └── utils/
│   └── integration/          # 統合テスト
│       └── e2e/
├── examples/                  # 使用例とサンプル設定
│   ├── config.example.json
│   └── sample-files/
├── docs/                      # ドキュメント
│   ├── API.md
│   ├── CONTRIBUTING.md
│   └── ARCHITECTURE.md
├── scripts/                   # ビルド・開発スクリプト
│   ├── build.ts
│   └── test-setup.ts
├── config.json                # デフォルト設定ファイル
├── deno.json                  # Deno設定
├── README.md
└── LICENSE
```

### ディレクトリ説明

- **src/**: すべてのソースコードを格納
  - **config/**: 設定ファイルの読み込みと検証
  - **core/**: ビジネスロジック(純粋関数中心)
  - **models/**: TypeScript型定義とインターフェース
  - **utils/**: 再利用可能なユーティリティ関数
  - **cli/**: コマンドラインインターフェース関連

- **tests/**: すべてのテストコード
  - **unit/**: 関数単位のテスト
  - **integration/**: モジュール間統合テスト、E2Eテスト

- **examples/**: サンプル設定とテスト用ファイル

- **docs/**: プロジェクトドキュメント

## Naming Conventions

### Files

- **モジュールファイル**: `kebab-case.ts` (例: `file-system.ts`, `config-loader.ts`)
- **テストファイル**: `[filename]_test.ts` (例: `scanner_test.ts`, `grouper_test.ts`)
- **型定義ファイル**: `kebab-case.ts` (例: `file-info.ts`, `config.ts`)
- **設定ファイル**: `kebab-case.json` (例: `config.json`, `deno.json`)

### Code

- **型/インターフェース**: `PascalCase`
  ```typescript
  interface FileInfo { ... }
  type ConfigSchema = { ... }
  ```

- **関数**: `camelCase`
  ```typescript
  function scanDirectory(path: string): FileInfo[] { ... }
  const groupByPrefix = (files: FileInfo[]) => { ... }
  ```

- **定数**: `UPPER_SNAKE_CASE`
  ```typescript
  const MAX_FILE_SIZE = 1_000_000_000;
  const DEFAULT_COMPARE_LENGTH = 10;
  ```

- **変数**: `camelCase`
  ```typescript
  const fileList = await scanDirectory(targetPath);
  let isDryRun = true;
  ```

## Import Patterns

### Import Order

```typescript
// 1. Deno標準ライブラリ
import { parse } from "https://deno.land/std@0.210.0/flags/mod.ts";
import { existsSync } from "https://deno.land/std@0.210.0/fs/mod.ts";

// 2. プロジェクト内モジュール(絶対パス、import maps使用)
import type { Config, FileInfo } from "@/models/file-info.ts";
import { loadConfig } from "@/config/loader.ts";

// 3. 相対インポート(同一ディレクトリ内)
import { formatFileSize } from "./formatter.ts";
import { compareBySize } from "./comparator.ts";
```

### Module Organization

- **絶対インポート**: `@/`エイリアスを使用(deno.jsonで設定)
  ```json
  {
    "imports": {
      "@/": "./src/"
    }
  }
  ```
- **相対インポート**: 同一ディレクトリまたは隣接ディレクトリのみ
- **URL インポート**: Deno標準ライブラリはURLで指定、バージョン固定

## Code Structure Patterns

### Module Organization (ファイル内の構造)

```typescript
// 1. インポート
import { ... } from "...";

// 2. 型定義
export interface FileInfo { ... }
export type Result = { ... };

// 3. 定数
const DEFAULT_BUFFER_SIZE = 4096;

// 4. メイン実装(純粋関数)
export function scanDirectory(path: string): FileInfo[] {
  // 実装
}

// 5. ヘルパー関数(プライベート、エクスポートしない)
function isValidPath(path: string): boolean {
  // 実装
}

// 6. エクスポート(必要に応じて再エクスポート)
export { loadConfig } from "./loader.ts";
```

### Function Organization (関数内の構造)

```typescript
export function processFiles(files: FileInfo[], config: Config): Result {
  // 1. 入力検証
  if (files.length === 0) {
    throw new Error("No files provided");
  }

  // 2. データ変換パイプライン(関数型スタイル)
  const grouped = groupByPrefix(files, config.compareLength);
  const selected = selectBestFiles(grouped);
  const toDelete = filterDeletionTargets(files, selected);

  // 3. 結果の構築と返却
  return {
    kept: selected,
    deleted: toDelete,
    summary: generateSummary(selected, toDelete),
  };
}
```

### File Organization Principles

1. **単一責任**: 1ファイル = 1つの明確な責務
   - `scanner.ts`: ファイルスキャンのみ
   - `grouper.ts`: グループ化のみ

2. **純粋関数優先**: 副作用を分離
   ```typescript
   // 純粋関数(core/)
   export function selectBestFile(files: FileInfo[]): FileInfo { ... }

   // 副作用を持つ関数(utils/)
   export async function deleteFile(path: string): Promise<void> { ... }
   ```

3. **エクスポートの明示**:
   - パブリックAPI: `export`で明示
   - プライベート実装: エクスポートしない

## Code Organization Principles

1. **Single Responsibility**: 各モジュールは単一の責務を持つ
   - `scanner.ts`: ディレクトリスキャンとFileInfo収集のみ
   - `selector.ts`: 保持ファイル選択ロジックのみ

2. **Modularity**: 機能ごとに独立したモジュール
   - 各モジュールは他のモジュールと疎結合
   - 依存関係は型定義を通じて明確化

3. **Testability**: テスト可能な設計
   - 純粋関数を優先(入力→出力が明確)
   - 副作用は別モジュールに分離
   - モックやスタブが不要な設計

4. **Consistency**: プロジェクト全体で一貫したパターン
   - 命名規則の統一
   - ファイル構造の統一
   - エラーハンドリングパターンの統一

## Module Boundaries

### 依存関係の方向

```
CLI → Core → Models
  ↓     ↓       ↑
Utils ←─┘       │
  ↓             │
Config ─────────┘
```

**ルール**:

- **Models**: 他のモジュールに依存しない(純粋な型定義)
- **Core**: Modelsのみに依存(ビジネスロジック)
- **Utils**: ModelsとCoreに依存可能(汎用機能)
- **Config**: Modelsに依存(設定管理)
- **CLI**: すべてに依存可能(エントリーポイント)

### Public API vs Internal

- **Public API**: `src/main.ts`から再エクスポートされる関数のみ
  ```typescript
  // src/main.ts
  export { scanDirectory } from "./core/scanner.ts";
  export { processFiles } from "./core/executor.ts";
  export type { Config, FileInfo } from "./models/file-info.ts";
  ```

- **Internal**: モジュール内部のヘルパー関数(エクスポートしない)

### Core vs Utilities

- **Core**: ドメイン固有のビジネスロジック(重複検出、ファイル選択)
- **Utils**: 汎用的な機能(ファイルシステム操作、ロギング)

## Code Size Guidelines

### ファイルサイズ

- **最大行数**: 300行/ファイル
  - 超える場合は責務ごとに分割
  - 例: `scanner.ts` → `scanner.ts` + `file-walker.ts`

### 関数サイズ

- **推奨最大**: 50行/関数
- **理想**: 10-20行/関数
- **複雑な処理**: ヘルパー関数に分割

### ネスト深度

- **最大ネストレベル**: 3
- **推奨**: 2以下
- **対策**: 早期リターン、ガード節の活用
  ```typescript
  // Good
  function process(data: Data | null): Result {
    if (!data) return emptyResult;
    if (data.isInvalid()) return errorResult;

    return processValid(data);
  }

  // Bad (深いネスト)
  function process(data: Data | null): Result {
    if (data) {
      if (!data.isInvalid()) {
        // 深くネストした処理
      }
    }
  }
  ```

### 循環的複雑度

- **最大**: 10
- **推奨**: 5以下
- **対策**: 条件分岐を関数に抽出

## Dashboard/Monitoring Structure (if applicable)

現状は該当なし。将来的に以下のような構造を検討:

```
src/
├── core/              # 既存コアロジック
└── dashboard/         # ダッシュボード機能(将来追加)
    ├── server.ts     # Webサーバー
    ├── routes.ts     # APIルーティング
    ├── static/       # 静的ファイル
    └── templates/    # HTMLテンプレート
```

**分離原則**:

- ダッシュボードはオプション機能(コア機能に影響なし)
- 独立したCLIエントリーポイント: `chdt serve`
- コアロジックへの依存は読み取り専用

## Documentation Standards

### JSDocコメント

すべてのパブリック関数には JSDoc を記述:

````typescript
/**
 * 指定されたディレクトリ内のファイル情報を再帰的にスキャンする
 *
 * @param dirPath - スキャン対象のディレクトリパス
 * @param options - スキャンオプション
 * @returns ファイル情報の配列
 * @throws {Deno.errors.NotFound} ディレクトリが存在しない場合
 *
 * @example
 * ```ts
 * const files = await scanDirectory("./data", { recursive: true });
 * console.log(`Found ${files.length} files`);
 * ```
 */
export async function scanDirectory(
  dirPath: string,
  options: ScanOptions = {},
): Promise<FileInfo[]> {
  // 実装
}
````

### インラインコメント

- 複雑なロジック、非自明なアルゴリズムには説明を追加
- 「なぜ」を説明(「何を」はコードから読み取れるため不要)

```typescript
// ファイルサイズが同一の場合、更新日時で比較
// 理由: 最新版のファイルを優先的に保持するため
if (a.size === b.size) {
  return b.mtime.getTime() - a.mtime.getTime();
}
```

### READMEファイル

主要なディレクトリには README.md を配置:

- `src/core/README.md`: コアロジックの概要
- `src/models/README.md`: 型定義の説明
- `tests/README.md`: テスト戦略と実行方法

### ドキュメント生成

`deno doc` コマンドでAPIドキュメントを自動生成:

```bash
deno doc --html --output=./docs/api ./src/main.ts
```
