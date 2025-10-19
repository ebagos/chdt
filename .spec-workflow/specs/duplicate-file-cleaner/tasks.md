# Tasks Document

## Phase 1: 基盤となる型定義とプロジェクト設定

-
  1. [x] プロジェクト初期設定とdeno.json作成
  - Files: deno.json, .gitignore
  - deno.jsonにimport mapsとコンパイラオプションを設定
  - .gitignoreにDeno標準の除外設定を追加
  - Purpose: プロジェクトの基盤設定を確立
  - _Requirements: Non-functional (Maintainability, Compatibility)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: DevOps Engineer with expertise in Deno project configuration | Task: Create deno.json with import maps (@/ alias pointing to ./src/), compiler options (strict mode enabled), and .gitignore following Deno best practices. Set up basic project structure according to structure.md. | Restrictions: Use only Deno standard configuration, do not add external dependencies, follow structure.md directory conventions exactly | Leverage: structure.md for directory layout, tech.md for Deno version requirements | Success: deno.json created with proper import maps and strict TypeScript settings, .gitignore excludes coverage/ and build artifacts, project structure matches structure.md. After completing this task, update tasks.md to mark task 1 as completed [x]._

-
  2. [x] データモデル型定義の作成 (src/models/)
  - Files: src/models/file-info.ts, src/models/config.ts, src/models/result.ts
  - FileInfo, Config, CliOptions, FileGroup, ExecutionResultの型定義を作成
  - すべてのフィールドにJSDocコメントを追加
  - Purpose: 型安全性を確保し、プロジェクト全体の契約を確立
  - _Requirements: Requirement 1, 2, 5 (データ構造)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: TypeScript Developer specializing in type systems and data modeling | Task: Create comprehensive TypeScript interfaces for FileInfo, Config, CliOptions, FileGroup, and ExecutionResult following design.md specifications. Add detailed JSDoc comments for all fields. | Restrictions: Use only TypeScript built-in types and Deno types, no external dependencies, follow PascalCase for type names, ensure all types are exported | Leverage: design.md Data Models section for exact type definitions, structure.md for file organization and naming conventions | Success: All 3 files created with proper types, comprehensive JSDoc comments, no compilation errors with deno check. Before starting, mark task 2 as in-progress [-] in tasks.md. After completion, mark as completed [x]._

## Phase 2: 設定管理モジュール (src/config/)

-
  3. [x] 設定ファイルローダーの実装
  - File: src/models/config.ts, src/config/loader.ts
  - loadConfig関数を実装し、config.jsonを読み込む
  - ファイル存在チェックとエラーハンドリングを追加
  - Purpose: 設定ファイルの読み込み機能を提供
  - _Requirements: Requirement 1 (設定ファイルの読み込みと検証)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Backend Developer with expertise in file I/O and error handling | Task: Implement loadConfig function that reads config.json using Deno.readTextFile, parses JSON, and returns Config type. Handle file not found and JSON parse errors with descriptive messages following design.md error handling section. | Restrictions: Use only Deno standard library (Deno.readTextFile, JSON.parse), do not use try-catch without proper error messages, must be async function | Leverage: design.md Component 1 specification, models/config.ts for Config type | Success: loadConfig successfully reads valid config.json, throws clear errors for missing files and invalid JSON with appropriate error messages. Mark task 3 as [-] when starting, [x] when completed in tasks.md._

-
  4. [x] 設定検証モジュールの実装
  - File: src/config/validator.ts
  - validateConfig関数を実装(純粋関数)
  - directories配列とcompareLength正整数の検証
  - Purpose: 設定の妥当性を保証
  - _Requirements: Requirement 1 (設定ファイルの読み込みと検証)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Software Quality Engineer with expertise in data validation | Task: Implement validateConfig as a pure function that validates unknown input and returns Config type. Check that directories is an array of strings, compareLength is positive integer. Throw ValidationError with specific field errors. | Restrictions: Must be pure function (no side effects), use type guards for runtime validation, throw custom ValidationError class, do not use external validation libraries | Leverage: design.md Component 2 specification, models/config.ts for Config type | Success: validateConfig correctly validates all valid configs, rejects invalid configs with specific error messages (e.g., "directories must be an array"), function is pure and testable. Update tasks.md: [-] when starting, [x] when done._

-
  5. [x] 設定モジュールのユニットテスト
  - File: tests/unit/config/loader_test.ts, tests/unit/config/validator_test.ts
  - loadConfigとvalidateConfigのテストを作成
  - 正常系、異常系、エッジケースをカバー
  - Purpose: 設定モジュールの信頼性を確保
  - _Requirements: Requirement 1, Non-functional (Testability)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: QA Engineer with expertise in unit testing and Deno test framework | Task: Create comprehensive unit tests for loadConfig and validateConfig using Deno.test. Test success cases, file not found, invalid JSON, invalid schema (missing fields, wrong types). Use temporary files for loadConfig tests. | Restrictions: Use only deno test framework, create temporary test files with Deno.makeTempFile/Dir, clean up after tests, maintain test isolation | Leverage: design.md Testing Strategy section, tech.md for deno test usage | Success: All tests pass with deno test, covers success and failure scenarios, test coverage >95% for config module, tests are isolated and repeatable. Mark in tasks.md: [-] → [x]._

## Phase 3: ユーティリティモジュール (src/utils/)

-
  6. [x] ファイルシステムユーティリティの実装
  - File: src/utils/file-system.ts
  - exists, isDirectory, deleteFile関数を実装
  - エラーハンドリングを統一
  - Purpose: ファイルシステム操作の抽象化
  - _Requirements: Requirement 2, 7 (ファイル操作)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: System Programmer with expertise in file system operations | Task: Implement exists (check file/dir existence), isDirectory (check if path is directory), deleteFile (delete file) functions as async wrappers around Deno.stat and Deno.remove with unified error handling following design.md Component 10. | Restrictions: Use only Deno standard APIs (Deno.stat, Deno.remove), handle Deno.errors.NotFound gracefully, do not suppress errors silently, all functions must be async | Leverage: design.md Component 10 specification for exact interfaces | Success: All 3 functions work correctly, errors are properly handled with descriptive messages, functions are async and can be easily tested. Update tasks.md status._

-
  7. [x] 比較関数ユーティリティの実装
  - File: src/utils/comparator.ts
  - compareBySize, compareByMtime, compareBySizeThenMtime関数を実装
  - すべて純粋関数として実装
  - Purpose: ファイル比較ロジックを提供
  - _Requirements: Requirement 4 (保持ファイルの選択)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Functional Programming Specialist with expertise in pure functions | Task: Implement 3 comparison functions as pure functions: compareBySize (descending), compareByMtime (descending), compareBySizeThenMtime (size first, then mtime). All return -1, 0, or 1 for Array.sort compatibility following design.md Component 11. | Restrictions: Must be pure functions with no side effects, use only mathematical operations, return standard comparator values (-1/0/1), do not modify input objects | Leverage: design.md Component 11 for exact specifications, models/file-info.ts for FileInfo type | Success: All comparators work correctly with Array.sort, functions are pure and deterministic, edge cases (equal values) handled correctly. Mark tasks.md: [-] → [x]._

-
  8. [x] ロガーユーティリティの実装
  - File: src/utils/logger.ts
  - logInfo, logError, logDebugを実装
  - ログレベルに応じた出力制御
  - Purpose: 構造化ロギング機能を提供
  - _Requirements: Requirement 8 (詳細なログ出力)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: DevOps Engineer with expertise in logging and observability | Task: Implement logInfo, logError, logDebug functions using Deno console with timestamp prefixes. Add log level filtering based on environment variable LOG_LEVEL. Include error stack traces in logError following design.md Component 9. | Restrictions: Use only Deno console and Date API, support LOG_LEVEL env var (DEBUG/INFO/ERROR), do not use external logging libraries, ensure proper timestamp formatting | Leverage: design.md Component 9 specification | Success: Logs include timestamps, log level filtering works, error logs include stack traces, output is readable and structured. Update tasks.md._

-
  9. [x] ユーティリティモジュールのユニットテスト
  - Files: tests/unit/utils/file-system_test.ts, tests/unit/utils/comparator_test.ts, tests/unit/utils/logger_test.ts
  - 各ユーティリティ関数のテストを作成
  - エッジケースと境界値をカバー
  - Purpose: ユーティリティの信頼性を確保
  - _Requirements: Non-functional (Testability)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: QA Engineer with expertise in comprehensive unit testing | Task: Create unit tests for all utility functions. Test file-system functions with temp files, comparator functions with various FileInfo combinations, logger functions with mocked console. Cover success, failure, and edge cases per design.md Testing Strategy. | Restrictions: Use Deno.test only, create temp files for file-system tests and clean up, mock console for logger tests, ensure test isolation | Leverage: design.md Testing Strategy section | Success: All utility tests pass, coverage >90% for utils module, edge cases covered (empty arrays, null values, equal comparisons), tests are isolated. Mark tasks.md: [-] → [x]._

## Phase 4: コアビジネスロジック (src/core/)

-
  10. [x] ファイルスキャナーの実装
  - File: src/core/scanner.ts
  - scanDirectory関数を実装(再帰的スキャン)
  - シンボリックリンク対策とエラーハンドリング
  - Purpose: ディレクトリからファイル情報を収集
  - _Requirements: Requirement 2 (ファイル情報の収集)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Systems Developer with expertise in file system traversal and async programming | Task: Implement scanDirectory as async function that recursively walks directory using Deno.readDir, collects FileInfo for each file using Deno.stat. Skip symlinks to prevent infinite loops, log warnings for access errors and continue. Return FileInfo[] following design.md Component 3. | Restrictions: Use Deno.readDir and Deno.stat only, must handle Deno.errors.PermissionDenied gracefully, detect and skip symlinks (Deno.lstat), do not crash on access errors | Leverage: design.md Component 3 specification, utils/logger.ts for warnings, models/file-info.ts for FileInfo type | Success: Recursively scans directories, skips symlinks without errors, handles permission errors gracefully with warnings, returns correct FileInfo array. Performance: 10k files in <5s on SSD. Mark tasks.md: [-] → [x]._

-
  11. [x] ファイルグルーパーの実装
  - File: src/core/grouper.ts
  - groupByPrefix関数を実装(純粋関数)
  - ファイル名プレフィックスによるグループ化
  - Purpose: 類似ファイルをグループ化
  - _Requirements: Requirement 3 (ファイル名プレフィックスによるグループ化)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Functional Programming Expert specializing in data transformations | Task: Implement groupByPrefix as pure function that takes FileInfo[] and compareLength, extracts first N characters from each file name as prefix, groups files by prefix into Map<string, FileInfo[]>. Exclude groups with only 1 file following design.md Component 4. | Restrictions: Must be pure function, use Map for grouping, handle UTF-8 filenames correctly, handle short filenames (use full name if shorter than compareLength), do not mutate input array | Leverage: design.md Component 4 specification, std/path for basename extraction | Success: Correctly groups files by prefix, handles UTF-8 and short filenames, excludes single-file groups, function is pure and testable. Mark tasks.md._

-
  12. [x] ファイルセレクターの実装
  - File: src/core/selector.ts
  - selectBestFile, selectBestFiles関数を実装(純粋関数)
  - サイズと更新日時による最適ファイル選択
  - Purpose: 保持するファイルを選択
  - _Requirements: Requirement 4 (保持ファイルの選択)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Algorithm Specialist with expertise in sorting and selection algorithms | Task: Implement selectBestFile (selects best file from FileInfo[] using compareBySizeThenMtime) and selectBestFiles (applies selectBestFile to each group in Map) as pure functions. Selection logic: largest size, then newest mtime, then alphabetical path following design.md Component 5. | Restrictions: Must be pure functions, use compareBySizeThenMtime from utils/comparator.ts, do not mutate input data, handle empty arrays gracefully | Leverage: design.md Component 5, utils/comparator.ts for comparison functions | Success: Selects correct file based on size→mtime→path priority, works with all group sizes, functions are pure and deterministic. Update tasks.md: [-] → [x]._

-
  13. [x] ファイルエグゼキューターの実装
  - File: src/core/executor.ts
  - executeDelete関数を実装
  - ドライランモードと実削除モードの分岐
  - Purpose: ファイル削除またはドライラン実行
  - _Requirements: Requirement 6, 7 (ドライランモード、実削除モード)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Backend Developer with expertise in file operations and error handling | Task: Implement executeDelete async function that takes filesToDelete and isDryRun flag. In dry run mode, only log operations. In execute mode, delete files using utils/file-system.ts deleteFile, track success/failure counts, calculate freed space. Return ExecutionResult following design.md Component 6. | Restrictions: Must respect isDryRun flag strictly, handle deletion errors gracefully (log and continue), track all operations in ExecutionResult, use utils/file-system.ts for deletion | Leverage: design.md Component 6, utils/file-system.ts deleteFile, utils/logger.ts, models/result.ts for ExecutionResult | Success: Dry run mode never deletes files, execute mode deletes correctly, all operations logged, errors captured in result, freed space calculated accurately. Mark tasks.md._

-
  14. [x] コアモジュールのユニットテスト
  - Files: tests/unit/core/scanner_test.ts, tests/unit/core/grouper_test.ts, tests/unit/core/selector_test.ts, tests/unit/core/executor_test.ts
  - 各コアロジックのテストを作成
  - 純粋関数は入出力テスト、副作用関数はモックを使用
  - Purpose: コアロジックの信頼性を確保
  - _Requirements: Non-functional (Testability)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Senior QA Engineer with expertise in testing pure functions and async operations | Task: Create comprehensive unit tests for all core modules. Test scanner with temp directories, grouper with various filename patterns, selector with different file attributes, executor with both dry run and execute modes using temp files. Cover edge cases per design.md Testing Strategy. | Restrictions: Use Deno.test only, create temp files/dirs and clean up, pure functions need no mocking, mock file system for executor tests, ensure 95%+ coverage | Leverage: design.md Testing Strategy for test cases | Success: All core tests pass, coverage >95%, edge cases covered (empty inputs, UTF-8 filenames, symlinks, permission errors), tests validate both success and failure paths. Mark tasks.md: [-] → [x]._

## Phase 5: CLIインターフェース (src/cli/)

-
  15. [x] CLIパーサーの実装
  - File: src/cli/parser.ts
  - parseArgs関数を実装
  - --config, --execute, --help, --version, --log-levelのパース
  - Purpose: コマンドライン引数を解析
  - _Requirements: Requirement 9 (コマンドラインインターフェース)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: CLI Developer with expertise in argument parsing and user experience | Task: Implement parseArgs function using std/flags to parse command line arguments. Support flags: --config (default ./config.json), --execute (boolean), --help, --version, --log-level (DEBUG/INFO/ERROR, default INFO). Return CliOptions following design.md Component 7. | Restrictions: Use std/flags only, validate log-level values, provide default values for all options, handle unknown flags gracefully | Leverage: design.md Component 7, std/flags from Deno standard library, models/config.ts for CliOptions type | Success: All flags parsed correctly, defaults work, unknown flags show error, returns proper CliOptions object. Mark tasks.md: [-] → [x]._

-
  16. [x] CLIフォーマッターの実装
  - File: src/cli/formatter.ts
  - formatFileInfo, formatGroup, formatSummary関数を実装
  - 人間が読みやすい形式で出力を整形
  - Purpose: 出力を整形して表示
  - _Requirements: Requirement 6, 7, 8 (ログ出力)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Frontend Developer with expertise in data formatting and UX | Task: Implement formatFileInfo (format single file with size in KB/MB/GB, mtime in ISO format), formatGroup (format file group with prefix and list of files), formatSummary (format ExecutionResult with counts and freed space). Make output human-readable following design.md Component 8. | Restrictions: Must be pure functions, format file sizes in appropriate units (B/KB/MB/GB), use ISO 8601 for dates, ensure output is aligned and readable, do not use external formatting libraries | Leverage: design.md Component 8 specification, models/file-info.ts and models/result.ts for types | Success: Output is clear and readable, file sizes properly formatted, dates in ISO format, all formatters are pure functions. Update tasks.md._

-
  17. [x] メインエントリーポイントの実装
  - File: src/main.ts
  - すべてのモジュールを統合してパイプライン実行
  - エラーハンドリングと終了コードの設定
  - Purpose: アプリケーションのエントリーポイント
  - _Requirements: All (全体統合)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Senior Full-stack Developer with expertise in application architecture and integration | Task: Create main.ts as entry point that orchestrates the complete pipeline: parse args → load config → validate config → scan directories → group files → select best files → execute/dry run → format and display results. Handle all errors gracefully with appropriate exit codes (0 for success, 1 for errors) following design.md Architecture and Error Handling. | Restrictions: Must follow pipeline architecture from tech.md, handle errors at each stage with proper messages, set correct exit codes (Deno.exit), use utils/logger.ts for all logging | Leverage: design.md Architecture section for pipeline flow, all implemented modules (cli/parser, config/loader, core/*), tech.md for pipeline architecture | Success: Complete pipeline works end-to-end, errors handled gracefully with clear messages, correct exit codes, follows pipeline architecture. Mark tasks.md: [-] → [x]._

-
  18. [x] ヘルプとバージョン表示の実装
  - File: src/cli/help.ts
  - showHelp, showVersion関数を実装
  - 使用方法とバージョン情報を表示
  - Purpose: ユーザーガイダンスを提供
  - _Requirements: Requirement 9 (コマンドラインインターフェース)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Technical Writer with expertise in CLI documentation | Task: Implement showHelp (displays usage, flags, examples) and showVersion (displays version number). Include clear descriptions of all flags, default values, and practical examples. Version should be read from a constant. | Restrictions: Use console.log only, keep help text concise but comprehensive, include examples of common usage patterns, version format: semver (e.g., 0.1.0) | Leverage: design.md Component 7 for flag descriptions, product.md for tool description | Success: Help text is clear and informative with examples, version displays correctly, both functions are easy to update. Update tasks.md._

## Phase 6: 統合テストとドキュメント

-
  19. [x] 統合テストの作成
  - File: tests/integration/e2e/full-workflow_test.ts
  - エンドツーエンドのワークフローテストを作成
  - 一時ディレクトリとファイルを使用
  - Purpose: 全体フローの動作を検証
  - _Requirements: Non-functional (Testability), All requirements_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: QA Automation Engineer with expertise in integration testing | Task: Create E2E tests that test complete workflows: 1) Dry run with sample files, 2) Execute mode deleting duplicates, 3) Error scenarios (missing config, invalid config, missing directory), 4) Multiple directories, 5) Various file patterns. Use temp directories and files. Verify output, exit codes, and file system changes following design.md Testing Strategy E2E section. | Restrictions: Use Deno.test only, create temp files/dirs with realistic test data, clean up all test artifacts, run actual main.ts logic (not mocked), verify both console output and file system state | Leverage: design.md Testing Strategy E2E scenarios, Deno.makeTempDir for test isolation | Success: All E2E scenarios pass, dry run doesn't delete files, execute mode deletes correctly, error cases handled properly, tests are reliable and isolated. Coverage includes all critical user journeys. Mark tasks.md: [-] → [x]._

-
  20. [x] サンプル設定とドキュメントの作成
  - Files: config.json, examples/config.example.json, README.md, docs/API.md
  - デフォルト設定とサンプル設定を作成
  - READMEに使用方法を記載、API.mdに関数仕様を記載
  - Purpose: ユーザーガイドと開発者ドキュメントを提供
  - _Requirements: Non-functional (Usability)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Technical Writer with expertise in developer documentation | Task: Create config.json (basic default), examples/config.example.json (comprehensive example), README.md (installation, usage, examples), docs/API.md (JSDoc-based API documentation). README should include quick start, all CLI flags, configuration format, examples. API.md should document all public functions. | Restrictions: Keep README concise but complete, use Markdown formatting, include code examples in README, API.md should be generated from JSDoc comments or written to match JSDoc | Leverage: product.md for feature descriptions, design.md for API specifications, structure.md for documentation standards | Success: Config files are valid JSON with comments (as examples), README is clear with working examples, API.md documents all public APIs, documentation matches actual implementation. Update tasks.md._

-
  21. [x] ビルドスクリプトの作成
  - File: scripts/build.ts
  - deno compileでバイナリをビルドするスクリプト
  - Linux, macOS, Windows向けのクロスコンパイル
  - Purpose: 配布可能なバイナリを生成
  - _Requirements: Non-functional (Deployment & Distribution)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Build Engineer with expertise in Deno compilation and cross-platform builds | Task: Create build.ts script that uses deno compile to build standalone binaries for linux-x86_64, darwin-x86_64, darwin-aarch64, windows-x86_64 targets. Output binaries to build/ directory with appropriate names (chdt-linux, chdt-macos, chdt-windows.exe). Set required permissions (--allow-read, --allow-write). | Restrictions: Use Deno.Command for deno compile, support multiple targets, name binaries appropriately per platform, output to build/ directory, set minimal required permissions | Leverage: tech.md for target platforms and distribution method, deno compile documentation | Success: Script builds binaries for all platforms, binaries are standalone and executable, permissions are correctly set, output directory is organized. Mark tasks.md: [-] → [x]._

## Phase 7: 最終検証とクリーンアップ

-
  22. [x] 全テストの実行とカバレッジ確認
  - Command: deno test --coverage=coverage
  - すべてのテストを実行しカバレッジを確認
  - カバレッジ80%以上を確認
  - Purpose: コード品質を保証
  - _Requirements: Non-functional (Testability)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: QA Lead with expertise in test coverage analysis | Task: Run all tests with deno test --coverage=coverage, generate coverage report with deno coverage, verify overall coverage is ≥80%, core modules ≥95%. If coverage is insufficient, identify uncovered code and add tests. Document coverage results. | Restrictions: Use deno test and deno coverage only, do not lower quality standards to meet coverage, focus on meaningful tests not just coverage numbers, ensure all tests pass before checking coverage | Leverage: design.md Testing Strategy coverage targets | Success: All tests pass, overall coverage ≥80%, core modules ≥95%, coverage report generated and reviewed, any gaps identified and addressed. Mark tasks.md: [-] → [x]._

-
  23. [x] Lintとフォーマットの実行
  - Commands: deno fmt, deno lint
  - コードフォーマットとLintを実行
  - すべての警告を解消
  - Purpose: コード品質とスタイルの統一
  - _Requirements: Non-functional (Maintainability)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Code Quality Engineer with expertise in linting and formatting | Task: Run deno fmt on entire codebase to ensure consistent formatting, run deno lint and fix all warnings. Verify no lint errors remain, all files follow Deno formatting standards per structure.md code quality guidelines. | Restrictions: Use deno fmt and deno lint only, fix all warnings (do not disable linter), ensure formatting matches structure.md conventions, commit formatted code | Leverage: structure.md for code style standards, tech.md for deno fmt/lint usage | Success: deno fmt makes no changes (already formatted), deno lint reports no warnings, code follows all style conventions. Update tasks.md._

-
  24. [x] 手動E2Eテストと最終検証
  - Tasks: 実際のファイルで動作確認、全シナリオのテスト
  - ドライラン、実削除、エラーケースを手動で検証
  - パフォーマンステスト(10,000ファイルで5秒以内)
  - Purpose: 実環境での動作を最終確認
  - _Requirements: All requirements, Non-functional (Performance, Reliability)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Senior QA Engineer with expertise in manual testing and validation | Task: Perform manual E2E testing with real file scenarios: 1) Create 10k+ test files, run dry run and verify output, 2) Run execute mode and verify correct files deleted, 3) Test all error scenarios (missing config, invalid config, permission errors), 4) Verify performance (10k files in <5s), 5) Test all CLI flags. Document results and any issues found. | Restrictions: Test with realistic file quantities and names (including UTF-8, spaces, special chars), verify performance requirements, test all CLI options, do not skip error scenarios | Leverage: requirements.md for all acceptance criteria, tech.md for performance requirements | Success: All manual tests pass, performance meets requirements (<5s for 10k files), all CLI flags work correctly, error handling is graceful, no critical issues found. Mark tasks.md: [-] → [x]._

-
  25. [x] 最終ドキュメント更新とリリース準備
  - Files: README.md, CHANGELOG.md, LICENSE
  - READMEの最終レビューと更新
  - CHANGELOG.mdを作成、LICENSEを追加
  - Purpose: リリース準備を完了
  - _Requirements: Non-functional (Usability, Distribution)_
  - _Prompt: Implement the task for spec duplicate-file-cleaner, first run spec-workflow-guide to get the workflow guide then implement the task: Role: Technical Writer and Release Manager | Task: Final review and update of README.md with actual usage examples, create CHANGELOG.md with version 0.1.0 release notes (initial release with all features from requirements.md), add LICENSE file (choose appropriate open source license). Ensure all documentation is accurate and complete. | Restrictions: README must have working examples that match actual CLI, CHANGELOG follows Keep a Changelog format, choose standard OSS license (MIT, Apache 2.0, etc.), verify all links and examples work | Leverage: product.md for feature descriptions, requirements.md for feature list in CHANGELOG | Success: README is complete and accurate with working examples, CHANGELOG documents all features, LICENSE is included, documentation is ready for public release. Mark tasks.md: [-] → [x]._
