import {
  assertEquals,
  assertRejects,
} from "https://deno.land/std@0.210.0/assert/mod.ts";
import { deleteFile, exists, isDirectory } from "@/utils/file-system.ts";

Deno.test("exists - ファイルが存在する場合true", async () => {
  const tempFile = await Deno.makeTempFile();

  try {
    const result = await exists(tempFile);
    assertEquals(result, true);
  } finally {
    await Deno.remove(tempFile);
  }
});

Deno.test("exists - ディレクトリが存在する場合true", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    const result = await exists(tempDir);
    assertEquals(result, true);
  } finally {
    await Deno.remove(tempDir);
  }
});

Deno.test("exists - 存在しない場合false", async () => {
  const result = await exists("/non/existent/path");
  assertEquals(result, false);
});

Deno.test("isDirectory - ディレクトリの場合true", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    const result = await isDirectory(tempDir);
    assertEquals(result, true);
  } finally {
    await Deno.remove(tempDir);
  }
});

Deno.test("isDirectory - ファイルの場合false", async () => {
  const tempFile = await Deno.makeTempFile();

  try {
    const result = await isDirectory(tempFile);
    assertEquals(result, false);
  } finally {
    await Deno.remove(tempFile);
  }
});

Deno.test("isDirectory - 存在しないパスの場合エラー", async () => {
  await assertRejects(
    async () => {
      await isDirectory("/non/existent/path");
    },
    Error,
    "パスが存在しません",
  );
});

Deno.test("deleteFile - ファイルを削除できる", async () => {
  const tempFile = await Deno.makeTempFile();

  await deleteFile(tempFile);

  const stillExists = await exists(tempFile);
  assertEquals(stillExists, false);
});

Deno.test("deleteFile - 存在しないファイルの場合エラー", async () => {
  await assertRejects(
    async () => {
      await deleteFile("/non/existent/file.txt");
    },
    Error,
    "削除失敗: ファイルが存在しません",
  );
});
