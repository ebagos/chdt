import {
  assertEquals,
  assertRejects,
} from "https://deno.land/std@0.210.0/assert/mod.ts";
import { loadConfig } from "@/config/loader.ts";

Deno.test("loadConfig - 正常な設定ファイルを読み込む", async () => {
  // 一時ファイルを作成
  const tempFile = await Deno.makeTempFile({ suffix: ".json" });
  const testConfig = {
    directories: ["./test1", "./test2"],
    compareLength: 10,
  };

  try {
    await Deno.writeTextFile(tempFile, JSON.stringify(testConfig));

    const config = await loadConfig(tempFile);

    assertEquals(config.directories, ["./test1", "./test2"]);
    assertEquals(config.compareLength, 10);
  } finally {
    await Deno.remove(tempFile);
  }
});

Deno.test("loadConfig - ファイルが存在しない場合エラー", async () => {
  const nonExistentFile = "/non/existent/config.json";

  await assertRejects(
    async () => {
      await loadConfig(nonExistentFile);
    },
    Error,
    "設定ファイルが見つかりません",
  );
});

Deno.test("loadConfig - 不正なJSON形式の場合エラー", async () => {
  const tempFile = await Deno.makeTempFile({ suffix: ".json" });

  try {
    await Deno.writeTextFile(tempFile, "{ invalid json }");

    await assertRejects(
      async () => {
        await loadConfig(tempFile);
      },
      Error,
      "設定ファイルの形式が不正です",
    );
  } finally {
    await Deno.remove(tempFile);
  }
});

Deno.test("loadConfig - 空のオブジェクトでも読み込める", async () => {
  const tempFile = await Deno.makeTempFile({ suffix: ".json" });

  try {
    await Deno.writeTextFile(tempFile, "{}");

    const config = await loadConfig(tempFile);

    // 空のオブジェクトとして読み込まれる（検証はvalidatorで行う）
    assertEquals(Object.keys(config).length, 0);
  } finally {
    await Deno.remove(tempFile);
  }
});
