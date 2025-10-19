import { assertEquals } from "https://deno.land/std@0.210.0/assert/mod.ts";
import { executeDelete } from "@/core/executor.ts";
import type { FileGroup } from "@/models/result.ts";
import type { FileInfo } from "@/models/file-info.ts";

Deno.test("executeDelete - 正常系: ドライランモードでは削除しない", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // テストファイルを作成
    await Deno.writeTextFile(`${tempDir}/keep.txt`, "keep");
    await Deno.writeTextFile(`${tempDir}/delete1.txt`, "delete1");
    await Deno.writeTextFile(`${tempDir}/delete2.txt`, "delete2");

    const kept: FileInfo = {
      path: `${tempDir}/keep.txt`,
      name: "keep.txt",
      size: 4,
      mtime: new Date(),
    };

    const toDelete: FileInfo[] = [
      {
        path: `${tempDir}/delete1.txt`,
        name: "delete1.txt",
        size: 7,
        mtime: new Date(),
      },
      {
        path: `${tempDir}/delete2.txt`,
        name: "delete2.txt",
        size: 7,
        mtime: new Date(),
      },
    ];

    const groups: FileGroup[] = [
      {
        prefix: "test",
        files: [kept, ...toDelete],
        kept,
        toDelete,
      },
    ];

    const result = await executeDelete(groups, true);

    // 検証
    assertEquals(result.isDryRun, true);
    assertEquals(result.deletedCount, 2);
    assertEquals(result.failedCount, 0);
    assertEquals(result.freedSpace, 14);
    assertEquals(result.errors.length, 0);

    // ファイルが実際には削除されていないことを確認
    const keepExists = await Deno.stat(`${tempDir}/keep.txt`).then(() => true)
      .catch(() => false);
    const delete1Exists = await Deno.stat(`${tempDir}/delete1.txt`).then(() =>
      true
    ).catch(() => false);
    const delete2Exists = await Deno.stat(`${tempDir}/delete2.txt`).then(() =>
      true
    ).catch(() => false);

    assertEquals(keepExists, true);
    assertEquals(delete1Exists, true);
    assertEquals(delete2Exists, true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("executeDelete - 正常系: 実行モードでファイルを削除", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // テストファイルを作成
    await Deno.writeTextFile(`${tempDir}/keep.txt`, "keep");
    await Deno.writeTextFile(`${tempDir}/delete1.txt`, "delete1");
    await Deno.writeTextFile(`${tempDir}/delete2.txt`, "delete2");

    const kept: FileInfo = {
      path: `${tempDir}/keep.txt`,
      name: "keep.txt",
      size: 4,
      mtime: new Date(),
    };

    const toDelete: FileInfo[] = [
      {
        path: `${tempDir}/delete1.txt`,
        name: "delete1.txt",
        size: 7,
        mtime: new Date(),
      },
      {
        path: `${tempDir}/delete2.txt`,
        name: "delete2.txt",
        size: 7,
        mtime: new Date(),
      },
    ];

    const groups: FileGroup[] = [
      {
        prefix: "test",
        files: [kept, ...toDelete],
        kept,
        toDelete,
      },
    ];

    const result = await executeDelete(groups, false);

    // 検証
    assertEquals(result.isDryRun, false);
    assertEquals(result.deletedCount, 2);
    assertEquals(result.failedCount, 0);
    assertEquals(result.freedSpace, 14);
    assertEquals(result.errors.length, 0);

    // ファイルが実際に削除されたことを確認
    const keepExists = await Deno.stat(`${tempDir}/keep.txt`).then(() => true)
      .catch(() => false);
    const delete1Exists = await Deno.stat(`${tempDir}/delete1.txt`).then(() =>
      true
    ).catch(() => false);
    const delete2Exists = await Deno.stat(`${tempDir}/delete2.txt`).then(() =>
      true
    ).catch(() => false);

    assertEquals(keepExists, true);
    assertEquals(delete1Exists, false);
    assertEquals(delete2Exists, false);
  } finally {
    await Deno.remove(tempDir, { recursive: true }).catch(() => {});
  }
});

Deno.test("executeDelete - 正常系: 空のグループ配列", async () => {
  const groups: FileGroup[] = [];
  const result = await executeDelete(groups, true);

  assertEquals(result.deletedCount, 0);
  assertEquals(result.failedCount, 0);
  assertEquals(result.freedSpace, 0);
  assertEquals(result.errors.length, 0);
});

Deno.test("executeDelete - 正常系: 削除対象ファイルが0のグループ", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    await Deno.writeTextFile(`${tempDir}/keep.txt`, "keep");

    const kept: FileInfo = {
      path: `${tempDir}/keep.txt`,
      name: "keep.txt",
      size: 4,
      mtime: new Date(),
    };

    const groups: FileGroup[] = [
      {
        prefix: "test",
        files: [kept],
        kept,
        toDelete: [],
      },
    ];

    const result = await executeDelete(groups, false);

    assertEquals(result.deletedCount, 0);
    assertEquals(result.failedCount, 0);
    assertEquals(result.freedSpace, 0);

    // keepファイルが残っていることを確認
    const keepExists = await Deno.stat(`${tempDir}/keep.txt`).then(() => true)
      .catch(() => false);
    assertEquals(keepExists, true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("executeDelete - エラー系: 削除失敗時のエラーハンドリング", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    await Deno.writeTextFile(`${tempDir}/keep.txt`, "keep");

    const kept: FileInfo = {
      path: `${tempDir}/keep.txt`,
      name: "keep.txt",
      size: 4,
      mtime: new Date(),
    };

    // 存在しないファイルを削除対象に含める
    const toDelete: FileInfo[] = [
      {
        path: `${tempDir}/nonexistent.txt`,
        name: "nonexistent.txt",
        size: 10,
        mtime: new Date(),
      },
    ];

    const groups: FileGroup[] = [
      {
        prefix: "test",
        files: [kept, ...toDelete],
        kept,
        toDelete,
      },
    ];

    const result = await executeDelete(groups, false);

    // 削除失敗がカウントされる
    assertEquals(result.deletedCount, 0);
    assertEquals(result.failedCount, 1);
    assertEquals(result.freedSpace, 0);
    assertEquals(result.errors.length, 1);
    assertEquals(result.errors[0].path, `${tempDir}/nonexistent.txt`);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("executeDelete - 正常系: 複数グループの処理", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // グループ1のファイル
    await Deno.writeTextFile(`${tempDir}/photo1_keep.jpg`, "keep");
    await Deno.writeTextFile(`${tempDir}/photo1_del.jpg`, "delete");

    // グループ2のファイル
    await Deno.writeTextFile(`${tempDir}/doc1_keep.txt`, "keep");
    await Deno.writeTextFile(`${tempDir}/doc1_del.txt`, "delete");

    const group1Kept: FileInfo = {
      path: `${tempDir}/photo1_keep.jpg`,
      name: "photo1_keep.jpg",
      size: 4,
      mtime: new Date(),
    };

    const group1ToDelete: FileInfo[] = [
      {
        path: `${tempDir}/photo1_del.jpg`,
        name: "photo1_del.jpg",
        size: 6,
        mtime: new Date(),
      },
    ];

    const group2Kept: FileInfo = {
      path: `${tempDir}/doc1_keep.txt`,
      name: "doc1_keep.txt",
      size: 4,
      mtime: new Date(),
    };

    const group2ToDelete: FileInfo[] = [
      {
        path: `${tempDir}/doc1_del.txt`,
        name: "doc1_del.txt",
        size: 6,
        mtime: new Date(),
      },
    ];

    const groups: FileGroup[] = [
      {
        prefix: "photo1",
        files: [group1Kept, ...group1ToDelete],
        kept: group1Kept,
        toDelete: group1ToDelete,
      },
      {
        prefix: "doc1",
        files: [group2Kept, ...group2ToDelete],
        kept: group2Kept,
        toDelete: group2ToDelete,
      },
    ];

    const result = await executeDelete(groups, false);

    assertEquals(result.deletedCount, 2);
    assertEquals(result.failedCount, 0);
    assertEquals(result.freedSpace, 12);

    // 正しいファイルが削除されたことを確認
    const photo1KeepExists = await Deno.stat(`${tempDir}/photo1_keep.jpg`).then(
      () => true,
    ).catch(() => false);
    const photo1DelExists = await Deno.stat(`${tempDir}/photo1_del.jpg`).then(
      () => true,
    ).catch(() => false);
    const doc1KeepExists = await Deno.stat(`${tempDir}/doc1_keep.txt`).then(
      () => true,
    ).catch(() => false);
    const doc1DelExists = await Deno.stat(`${tempDir}/doc1_del.txt`).then(() =>
      true
    ).catch(() => false);

    assertEquals(photo1KeepExists, true);
    assertEquals(photo1DelExists, false);
    assertEquals(doc1KeepExists, true);
    assertEquals(doc1DelExists, false);
  } finally {
    await Deno.remove(tempDir, { recursive: true }).catch(() => {});
  }
});

Deno.test("executeDelete - 正常系: 一部成功・一部失敗の混在", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    await Deno.writeTextFile(`${tempDir}/keep.txt`, "keep");
    await Deno.writeTextFile(`${tempDir}/delete1.txt`, "delete1");

    const kept: FileInfo = {
      path: `${tempDir}/keep.txt`,
      name: "keep.txt",
      size: 4,
      mtime: new Date(),
    };

    const toDelete: FileInfo[] = [
      {
        path: `${tempDir}/delete1.txt`,
        name: "delete1.txt",
        size: 7,
        mtime: new Date(),
      },
      {
        path: `${tempDir}/nonexistent.txt`,
        name: "nonexistent.txt",
        size: 10,
        mtime: new Date(),
      },
    ];

    const groups: FileGroup[] = [
      {
        prefix: "test",
        files: [kept, ...toDelete],
        kept,
        toDelete,
      },
    ];

    const result = await executeDelete(groups, false);

    // 1つ成功、1つ失敗
    assertEquals(result.deletedCount, 1);
    assertEquals(result.failedCount, 1);
    assertEquals(result.freedSpace, 7);
    assertEquals(result.errors.length, 1);

    // delete1.txtは削除され、nonexistent.txtはエラー
    const delete1Exists = await Deno.stat(`${tempDir}/delete1.txt`).then(() =>
      true
    ).catch(() => false);
    assertEquals(delete1Exists, false);
  } finally {
    await Deno.remove(tempDir, { recursive: true }).catch(() => {});
  }
});
