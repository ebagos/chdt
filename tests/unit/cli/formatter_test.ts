import { assertEquals } from "https://deno.land/std@0.210.0/assert/mod.ts";
import { formatFileInfo, formatGroup, formatSummary } from "@/cli/formatter.ts";
import type { FileInfo } from "@/models/file-info.ts";
import type { ExecutionResult, FileGroup } from "@/models/result.ts";

Deno.test("formatFileInfo - 正常系: バイト単位（1024未満）", () => {
  const file: FileInfo = {
    path: "/path/to/file.txt",
    name: "file.txt",
    size: 500,
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const result = formatFileInfo(file);

  assertEquals(result, "file.txt (500 B, 2023-01-01T12:00:00.000Z)");
});

Deno.test("formatFileInfo - 正常系: KB単位", () => {
  const file: FileInfo = {
    path: "/path/to/file.txt",
    name: "file.txt",
    size: 2048,
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const result = formatFileInfo(file);

  assertEquals(result, "file.txt (2.00 KB, 2023-01-01T12:00:00.000Z)");
});

Deno.test("formatFileInfo - 正常系: MB単位", () => {
  const file: FileInfo = {
    path: "/path/to/file.jpg",
    name: "file.jpg",
    size: 1024 * 1024 * 5, // 5 MB
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const result = formatFileInfo(file);

  assertEquals(result, "file.jpg (5.00 MB, 2023-01-01T12:00:00.000Z)");
});

Deno.test("formatFileInfo - 正常系: GB単位", () => {
  const file: FileInfo = {
    path: "/path/to/file.mp4",
    name: "file.mp4",
    size: 1024 * 1024 * 1024 * 2.5, // 2.5 GB
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const result = formatFileInfo(file);

  assertEquals(result, "file.mp4 (2.50 GB, 2023-01-01T12:00:00.000Z)");
});

Deno.test("formatFileInfo - 正常系: 0バイト", () => {
  const file: FileInfo = {
    path: "/path/to/empty.txt",
    name: "empty.txt",
    size: 0,
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const result = formatFileInfo(file);

  assertEquals(result, "empty.txt (0 B, 2023-01-01T12:00:00.000Z)");
});

Deno.test("formatFileInfo - 正常系: UTF-8ファイル名", () => {
  const file: FileInfo = {
    path: "/path/to/写真.jpg",
    name: "写真.jpg",
    size: 1024,
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const result = formatFileInfo(file);

  assertEquals(result, "写真.jpg (1.00 KB, 2023-01-01T12:00:00.000Z)");
});

Deno.test("formatFileInfo - 正常系: 異なる日時形式", () => {
  const file: FileInfo = {
    path: "/path/to/file.txt",
    name: "file.txt",
    size: 100,
    mtime: new Date("2024-12-31T23:59:59.999Z"),
  };

  const result = formatFileInfo(file);

  assertEquals(result, "file.txt (100 B, 2024-12-31T23:59:59.999Z)");
});

Deno.test("formatGroup - 正常系: 基本的なグループ", () => {
  const kept: FileInfo = {
    path: "/path/keep.jpg",
    name: "keep.jpg",
    size: 1024 * 1024,
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const toDelete: FileInfo[] = [
    {
      path: "/path/delete1.jpg",
      name: "delete1.jpg",
      size: 1024 * 500,
      mtime: new Date("2023-01-01T11:00:00.000Z"),
    },
    {
      path: "/path/delete2.jpg",
      name: "delete2.jpg",
      size: 1024 * 300,
      mtime: new Date("2023-01-01T10:00:00.000Z"),
    },
  ];

  const group: FileGroup = {
    prefix: "photo",
    files: [kept, ...toDelete],
    kept,
    toDelete,
  };

  const result = formatGroup(group);

  const expected = [
    "グループ: photo",
    "  保持: keep.jpg (1.00 MB, 2023-01-01T12:00:00.000Z)",
    "  削除: 2 ファイル",
    "    - delete1.jpg (500.00 KB, 2023-01-01T11:00:00.000Z)",
    "    - delete2.jpg (300.00 KB, 2023-01-01T10:00:00.000Z)",
  ].join("\n");

  assertEquals(result, expected);
});

Deno.test("formatGroup - 正常系: 削除対象ファイルなし", () => {
  const kept: FileInfo = {
    path: "/path/keep.txt",
    name: "keep.txt",
    size: 1024,
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const group: FileGroup = {
    prefix: "doc",
    files: [kept],
    kept,
    toDelete: [],
  };

  const result = formatGroup(group);

  const expected = [
    "グループ: doc",
    "  保持: keep.txt (1.00 KB, 2023-01-01T12:00:00.000Z)",
    "  削除: 0 ファイル",
  ].join("\n");

  assertEquals(result, expected);
});

Deno.test("formatGroup - 正常系: UTF-8プレフィックス", () => {
  const kept: FileInfo = {
    path: "/path/写真_001.jpg",
    name: "写真_001.jpg",
    size: 1024,
    mtime: new Date("2023-01-01T12:00:00.000Z"),
  };

  const group: FileGroup = {
    prefix: "写真_",
    files: [kept],
    kept,
    toDelete: [],
  };

  const result = formatGroup(group);

  const expected = [
    "グループ: 写真_",
    "  保持: 写真_001.jpg (1.00 KB, 2023-01-01T12:00:00.000Z)",
    "  削除: 0 ファイル",
  ].join("\n");

  assertEquals(result, expected);
});

Deno.test("formatSummary - 正常系: ドライランモード", () => {
  const group: FileGroup = {
    prefix: "test",
    files: [],
    kept: {
      path: "/path/keep.txt",
      name: "keep.txt",
      size: 1024,
      mtime: new Date(),
    },
    toDelete: [],
  };

  const result: ExecutionResult = {
    groups: [group],
    deletedCount: 5,
    failedCount: 0,
    freedSpace: 1024 * 1024 * 10, // 10 MB
    isDryRun: true,
    errors: [],
  };

  const formatted = formatSummary(result);

  const expected = [
    "=== 実行結果サマリー (DRY RUN) ===",
    "グループ数: 1",
    "削除成功: 5 ファイル",
    "削除失敗: 0 ファイル",
    "解放容量: 10.00 MB",
  ].join("\n");

  assertEquals(formatted, expected);
});

Deno.test("formatSummary - 正常系: 実行モード", () => {
  const result: ExecutionResult = {
    groups: [],
    deletedCount: 10,
    failedCount: 2,
    freedSpace: 1024 * 1024 * 1024 * 5.5, // 5.5 GB
    isDryRun: false,
    errors: [],
  };

  const formatted = formatSummary(result);

  const expected = [
    "=== 実行結果サマリー (EXECUTE) ===",
    "グループ数: 0",
    "削除成功: 10 ファイル",
    "削除失敗: 2 ファイル",
    "解放容量: 5.50 GB",
  ].join("\n");

  assertEquals(formatted, expected);
});

Deno.test("formatSummary - 正常系: エラーあり", () => {
  const result: ExecutionResult = {
    groups: [],
    deletedCount: 3,
    failedCount: 2,
    freedSpace: 1024 * 500, // 500 KB
    isDryRun: false,
    errors: [
      { path: "/path/error1.txt", error: "permission denied" },
      { path: "/path/error2.txt", error: "file not found" },
    ],
  };

  const formatted = formatSummary(result);

  const expected = [
    "=== 実行結果サマリー (EXECUTE) ===",
    "グループ数: 0",
    "削除成功: 3 ファイル",
    "削除失敗: 2 ファイル",
    "解放容量: 500.00 KB",
    "",
    "エラー詳細:",
    "  - /path/error1.txt: permission denied",
    "  - /path/error2.txt: file not found",
  ].join("\n");

  assertEquals(formatted, expected);
});

Deno.test("formatSummary - 正常系: 0バイト解放", () => {
  const result: ExecutionResult = {
    groups: [],
    deletedCount: 0,
    failedCount: 0,
    freedSpace: 0,
    isDryRun: true,
    errors: [],
  };

  const formatted = formatSummary(result);

  const expected = [
    "=== 実行結果サマリー (DRY RUN) ===",
    "グループ数: 0",
    "削除成功: 0 ファイル",
    "削除失敗: 0 ファイル",
    "解放容量: 0 B",
  ].join("\n");

  assertEquals(formatted, expected);
});

Deno.test("formatSummary - 正常系: 複数グループ", () => {
  const result: ExecutionResult = {
    groups: [{} as FileGroup, {} as FileGroup, {} as FileGroup],
    deletedCount: 15,
    failedCount: 1,
    freedSpace: 1024 * 1024 * 100, // 100 MB
    isDryRun: true,
    errors: [{ path: "/path/error.txt", error: "test error" }],
  };

  const formatted = formatSummary(result);

  const expected = [
    "=== 実行結果サマリー (DRY RUN) ===",
    "グループ数: 3",
    "削除成功: 15 ファイル",
    "削除失敗: 1 ファイル",
    "解放容量: 100.00 MB",
    "",
    "エラー詳細:",
    "  - /path/error.txt: test error",
  ].join("\n");

  assertEquals(formatted, expected);
});
