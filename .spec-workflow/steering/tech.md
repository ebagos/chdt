# Technology Stack

## Project Type

CHDT(Check Duplicate Tool)は、ファイルシステムを操作するコマンドラインツール(CLI)です。重複ファイルの検出と削除を自動化し、システム管理者や開発者がストレージを効率的に管理できるようにします。

## Core Technologies

### Primary Language(s)

- **Language**: TypeScript (最新安定版)
- **Runtime**: Deno (最新安定版)
- **Language-specific tools**: Deno標準ツールチェーン(deno fmt, deno lint, deno test)

### Key Dependencies/Libraries

本プロジェクトはDenoのランタイムと標準ライブラリのみを使用し、外部依存関係を最小限に抑えます。

- **Deno Standard Library**:
  - `std/fs`: ファイルシステム操作
  - `std/path`: パス処理とクロスプラットフォーム対応
  - `std/flags`: コマンドライン引数のパース
  - `std/log`: 構造化ログ出力
  - `std/testing`: ユニットテストフレームワーク

### Application Architecture

**関数型プログラミングパラダイム**を採用し、以下の原則に基づいて設計:

1. **純粋関数**: 副作用のない関数による予測可能な動作
2. **不変性**: データ構造の変更を避け、新しいオブジェクトを生成
3. **高階関数**: map, filter, reduce等を活用したデータ変換パイプライン
4. **関数合成**: 小さな関数を組み合わせて複雑な処理を構築

**アーキテクチャパターン**:

- **Pipeline Architecture**: データフロー型の処理
  1. Config読み込み → 2. ファイル情報収集 → 3. グループ化 → 4. フィルタリング → 5. 削除実行/ドライラン
- **Standalone**: 単一の実行可能ファイルとして動作

### Data Storage (if applicable)

- **Primary storage**: ファイルシステム(設定: config.json、ログ: テキストファイル)
- **Caching**: なし(各実行時にファイル情報を取得)
- **Data formats**:
  - 設定ファイル: JSON
  - ログ出力: 構造化テキスト(将来的にはオプションでJSON形式も対応)

### External Integrations (if applicable)

- **APIs**: なし(ローカルファイルシステムのみ)
- **Protocols**: ファイルシステムAPI(Deno.stat, Deno.readDir, Deno.remove等)
- **Authentication**: なし(ローカル実行のためOS権限に依存)

### Monitoring & Dashboard Technologies (if applicable)

現状は該当なし。将来的な拡張候補:

- **Terminal UI**: Rich CLIライブラリ(Cliffy等)による対話的UI
- **Progress Tracking**: プログレスバー表示

## Development Environment

### Build & Development Tools

- **Build System**: Denoネイティブ(コンパイル不要、deno run/deno compile)
- **Package Management**: Deno(import maps使用、npm互換性あり)
- **Development workflow**:
  - Watch mode: `deno run --watch`
  - REPL: `deno repl` でのインタラクティブテスト

### Code Quality Tools

- **Static Analysis**:
  - TypeScript コンパイラ(型チェック)
  - `deno lint`: ESLint互換のリンター
- **Formatting**: `deno fmt` (Prettier互換)
- **Testing Framework**:
  - `deno test`: Denoビルトインのテストランナー
  - テスト戦略: ユニットテスト(純粋関数)、統合テスト(E2Eシナリオ)
- **Documentation**:
  - JSDoc形式のインラインドキュメント
  - `deno doc`: 自動生成ドキュメント

### Version Control & Collaboration

- **VCS**: Git
- **Branching Strategy**: GitHub Flow
  - main: 安定版(リリース可能)
  - feature/*: 機能開発
  - bugfix/*: バグ修正
- **Code Review Process**:
  - Pull Request必須
  - 最低1名のレビュー承認
  - CI/CDによる自動テスト通過

### Dashboard Development (if applicable)

現状は該当なし。

## Deployment & Distribution (if applicable)

- **Target Platform(s)**:
  - Linux (主要ターゲット)
  - macOS (対応予定)
  - Windows (対応予定)
- **Distribution Method**:
  - バイナリ配布: `deno compile`による単一実行ファイル
  - ソース配布: GitHub Releases
  - 将来: パッケージマネージャー(Homebrew, apt等)
- **Installation Requirements**:
  - バイナリ版: なし(スタンドアロン実行可能)
  - ソース版: Deno runtime (最新安定版)
- **Update Mechanism**: 手動ダウンロード(将来: セルフアップデート機能)

## Technical Requirements & Constraints

### Performance Requirements

- **処理速度**: 10,000ファイル/5秒以内(SSD環境)
- **メモリ使用量**: 最大100MB(100,000ファイル処理時)
- **起動時間**: 1秒以内
- **スケーラビリティ**: 100万ファイルまで対応可能

### Compatibility Requirements

- **Platform Support**:
  - Linux (kernel 5.0+)
  - macOS (10.15+)
  - Windows (10+)
- **Dependency Versions**:
  - Deno: 1.40.0以上(import maps安定版以降)
  - TypeScript: Deno同梱版
- **Standards Compliance**:
  - POSIX準拠のファイルシステム操作
  - UTF-8エンコーディング

### Security & Compliance

- **Security Requirements**:
  - ファイル削除前の確認(ドライランモード)
  - パーミッションチェック(書き込み権限の事前確認)
  - シンボリックリンクの安全な処理(無限ループ防止)
- **Compliance Standards**: 特になし(ローカルツールのため)
- **Threat Model**:
  - 誤削除リスク: ドライランモードとログ出力で対策
  - 権限昇格: 不要(ユーザー権限内で動作)
  - データ漏洩: なし(外部通信なし)

### Scalability & Reliability

- **Expected Load**:
  - 通常: 1,000-10,000ファイル/実行
  - 最大: 1,000,000ファイル/実行
- **Availability Requirements**:
  - 単一実行のため該当なし
  - エラーハンドリング: グレースフルな失敗と詳細ログ
- **Growth Projections**:
  - Phase 1: ローカルファイルシステム
  - Phase 2: ネットワークドライブ対応
  - Phase 3: クラウドストレージ対応

## Technical Decisions & Rationale

### Decision Log

1. **Deno + TypeScript選択**:
   - **理由**:
     - Node.jsより安全なセキュリティモデル(明示的なパーミッション)
     - TypeScriptネイティブサポート(設定不要)
     - 標準ライブラリが充実(外部依存最小化)
     - 単一バイナリコンパイル対応
   - **代替案**: Node.js + TypeScript(却下: 依存管理の複雑さ)

2. **関数型プログラミング採用**:
   - **理由**:
     - テスト容易性(純粋関数は入出力が明確)
     - バグの少なさ(副作用の制限)
     - 並列処理への拡張性(不変データ構造)
   - **トレードオフ**: 学習曲線(チームメンバーのスキル要求)

3. **config.json形式**:
   - **理由**:
     - 人間とプログラムの両方で読み書き可能
     - JSONスキーマによる検証可能
     - DenoのJSON importサポート
   - **代替案**: YAML(却下: 標準ライブラリで対応)、TOML(却下: 複雑性)

4. **デフォルトドライランモード**:
   - **理由**:
     - ユーザーの誤操作防止(安全第一の原則)
     - 実行前の結果確認を強制
   - **トレードオフ**: 2回実行の手間(安全性を優先)

5. **外部依存ゼロ**:
   - **理由**:
     - セキュリティリスク最小化
     - メンテナンス負荷軽減
     - バイナリサイズの最小化
   - **制約**: Deno標準ライブラリの機能範囲内で実装

## Known Limitations

- **ハッシュベースの重複検出なし**:
  - **影響**: ファイル名が異なる完全重複ファイルは検出不可
  - **将来対応**: Phase 2でSHA256ハッシュ比較機能を追加予定

- **大規模ファイルセットでのメモリ使用**:
  - **影響**: 100万ファイル超ではメモリ消費が増加
  - **対策**: ストリーミング処理への移行を検討

- **並列処理未対応**:
  - **影響**: 処理速度が単一スレッドに制限される
  - **将来対応**: Deno Worker APIによる並列化

- **ネットワークドライブの性能**:
  - **影響**: NFS/SMB上では処理速度が低下する可能性
  - **現状**: ローカルファイルシステム推奨
