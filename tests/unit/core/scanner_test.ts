import {
  assertEquals,
  assertRejects,
} from "https://deno.land/std@0.210.0/assert/mod.ts";
import { scanDirectory } from "@/core/scanner.ts";

Deno.test("scanDirectory - 正常系: ファイルをスキャンできる", async () => {
  // 一時ディレクトリを作成
  const tempDir = await Deno.makeTempDir();

  try {
    // テスト用ファイルを作成
    await Deno.writeTextFile(`${tempDir}/file1.txt`, "content1");
    await Deno.writeTextFile(`${tempDir}/file2.txt`, "content2");

    // サブディレクトリとファイルを作成
    await Deno.mkdir(`${tempDir}/subdir`);
    await Deno.writeTextFile(`${tempDir}/subdir/file3.txt`, "content3");

    // スキャン実行
    const files = await scanDirectory(tempDir);

    // 検証
    assertEquals(files.length, 3);
    assertEquals(files.every((f) => f.path.startsWith(tempDir)), true);
    assertEquals(files.every((f) => typeof f.size === "number"), true);
    assertEquals(files.every((f) => f.mtime instanceof Date), true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("scanDirectory - 正常系: 空ディレクトリは空配列を返す", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    const files = await scanDirectory(tempDir);
    assertEquals(files.length, 0);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("scanDirectory - 正常系: ネストされたディレクトリを再帰的にスキャン", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // 深い階層のディレクトリを作成
    await Deno.mkdir(`${tempDir}/a/b/c`, { recursive: true });
    await Deno.writeTextFile(`${tempDir}/a/file1.txt`, "content");
    await Deno.writeTextFile(`${tempDir}/a/b/file2.txt`, "content");
    await Deno.writeTextFile(`${tempDir}/a/b/c/file3.txt`, "content");

    const files = await scanDirectory(tempDir);

    assertEquals(files.length, 3);
    assertEquals(files.some((f) => f.name === "file1.txt"), true);
    assertEquals(files.some((f) => f.name === "file2.txt"), true);
    assertEquals(files.some((f) => f.name === "file3.txt"), true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("scanDirectory - 正常系: シンボリックリンクをスキップ", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // 通常のファイルを作成
    await Deno.writeTextFile(`${tempDir}/file.txt`, "content");

    // シンボリックリンクを作成
    await Deno.symlink(`${tempDir}/file.txt`, `${tempDir}/link.txt`);

    const files = await scanDirectory(tempDir);

    // シンボリックリンクは除外され、元ファイルのみがスキャンされる
    assertEquals(files.length, 1);
    assertEquals(files[0].name, "file.txt");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("scanDirectory - エラー系: 存在しないディレクトリでエラー", async () => {
  await assertRejects(
    async () => await scanDirectory("/nonexistent/directory"),
    Error,
    "ディレクトリが存在しません",
  );
});

Deno.test("scanDirectory - 正常系: UTF-8ファイル名を正しく処理", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // 日本語ファイル名のファイルを作成
    await Deno.writeTextFile(`${tempDir}/テスト.txt`, "content");
    await Deno.writeTextFile(`${tempDir}/写真_001.jpg`, "content");

    const files = await scanDirectory(tempDir);

    assertEquals(files.length, 2);
    assertEquals(files.some((f) => f.name === "テスト.txt"), true);
    assertEquals(files.some((f) => f.name === "写真_001.jpg"), true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("scanDirectory - 正常系: ファイルサイズと更新日時を取得", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    const content = "test content with some length";
    await Deno.writeTextFile(`${tempDir}/file.txt`, content);

    const files = await scanDirectory(tempDir);

    assertEquals(files.length, 1);
    assertEquals(files[0].size, new TextEncoder().encode(content).length);
    assertEquals(files[0].mtime instanceof Date, true);
    assertEquals(files[0].mtime.getTime() > 0, true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});
