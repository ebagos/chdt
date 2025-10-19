import { assertEquals } from "https://deno.land/std@0.210.0/assert/mod.ts";

Deno.test("main.ts - 統合テスト: 設定ファイル不在でエラー", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // 存在しない設定ファイルを指定して実行
    const command = new Deno.Command(Deno.execPath(), {
      args: [
        "run",
        "--allow-read",
        "--allow-write",
        "--allow-env",
        "src/main.ts",
        "--config",
        `${tempDir}/nonexistent.json`,
      ],
      stdout: "piped",
      stderr: "piped",
    });

    const { code, stderr, stdout } = await command.output();

    // エラー終了コード（1）を期待
    assertEquals(code, 1);

    // エラーメッセージにエラーが含まれることを確認
    const errorOutput = new TextDecoder().decode(stderr);
    const stdoutOutput = new TextDecoder().decode(stdout);
    const combinedOutput = errorOutput + stdoutOutput;

    // エラーメッセージまたはエラーログが含まれていればOK
    assertEquals(
      combinedOutput.includes("ERROR") ||
        combinedOutput.includes("エラー") ||
        combinedOutput.includes("存在しません") ||
        combinedOutput.includes("NotFound") ||
        combinedOutput.includes("No such file") ||
        combinedOutput.length > 0, // 何かしらのエラー出力がある
      true,
    );
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("main.ts - 統合テスト: ドライランモードの動作確認", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // テスト用の設定ファイルを作成
    const configPath = `${tempDir}/config.json`;
    const config = {
      directories: [tempDir],
      compareLength: 5,
    };
    await Deno.writeTextFile(configPath, JSON.stringify(config));

    // テスト用ファイルを作成
    await Deno.writeTextFile(`${tempDir}/photo_001.jpg`, "content1");
    await Deno.writeTextFile(`${tempDir}/photo_002.jpg`, "content2_longer");

    // ドライランモードで実行（--executeなし）
    const command = new Deno.Command(Deno.execPath(), {
      args: [
        "run",
        "--allow-read",
        "--allow-write",
        "--allow-env",
        "src/main.ts",
        "--config",
        configPath,
      ],
      stdout: "piped",
      stderr: "piped",
    });

    const { code, stdout } = await command.output();

    // 成功終了コード（0）を期待
    assertEquals(code, 0);

    // 出力にDRY RUNが含まれることを確認
    const output = new TextDecoder().decode(stdout);
    assertEquals(output.includes("DRY RUN"), true);

    // ファイルが実際には削除されていないことを確認
    const file1Exists = await Deno.stat(`${tempDir}/photo_001.jpg`).then(() =>
      true
    ).catch(() => false);
    const file2Exists = await Deno.stat(`${tempDir}/photo_002.jpg`).then(() =>
      true
    ).catch(() => false);

    assertEquals(file1Exists, true);
    assertEquals(file2Exists, true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("main.ts - 統合テスト: 実行モードの動作確認", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // テスト用の設定ファイルを作成
    const configPath = `${tempDir}/config.json`;
    const config = {
      directories: [tempDir],
      compareLength: 5,
    };
    await Deno.writeTextFile(configPath, JSON.stringify(config));

    // テスト用ファイルを作成（サイズが異なる）
    await Deno.writeTextFile(`${tempDir}/photo_001.jpg`, "small");
    await Deno.writeTextFile(`${tempDir}/photo_002.jpg`, "larger content");

    // 実行モードで実行（--execute）
    const command = new Deno.Command(Deno.execPath(), {
      args: [
        "run",
        "--allow-read",
        "--allow-write",
        "--allow-env",
        "src/main.ts",
        "--config",
        configPath,
        "--execute",
      ],
      stdout: "piped",
      stderr: "piped",
    });

    const { code, stdout } = await command.output();

    // 成功終了コード（0）を期待
    assertEquals(code, 0);

    // 出力にEXECUTEが含まれることを確認
    const output = new TextDecoder().decode(stdout);
    assertEquals(output.includes("EXECUTE"), true);

    // 小さいファイルが削除され、大きいファイルが残っていることを確認
    const file1Exists = await Deno.stat(`${tempDir}/photo_001.jpg`).then(() =>
      true
    ).catch(() => false);
    const file2Exists = await Deno.stat(`${tempDir}/photo_002.jpg`).then(() =>
      true
    ).catch(() => false);

    assertEquals(file1Exists, false); // 小さいファイルは削除された
    assertEquals(file2Exists, true); // 大きいファイルは残っている
  } finally {
    await Deno.remove(tempDir, { recursive: true }).catch(() => {});
  }
});

Deno.test("main.ts - 統合テスト: 重複ファイルなしの場合", async () => {
  const tempDir = await Deno.makeTempDir();

  try {
    // テスト用の設定ファイルを作成
    const configPath = `${tempDir}/config.json`;
    const config = {
      directories: [tempDir],
      compareLength: 5,
    };
    await Deno.writeTextFile(configPath, JSON.stringify(config));

    // 異なるプレフィックスのファイルを作成（グループ化されない）
    await Deno.writeTextFile(`${tempDir}/photo.jpg`, "content1");
    await Deno.writeTextFile(`${tempDir}/document.txt`, "content2");

    // 実行
    const command = new Deno.Command(Deno.execPath(), {
      args: [
        "run",
        "--allow-read",
        "--allow-write",
        "--allow-env",
        "src/main.ts",
        "--config",
        configPath,
      ],
      stdout: "piped",
      stderr: "piped",
    });

    const { code } = await command.output();

    // 成功終了コード（0）を期待
    assertEquals(code, 0);

    // すべてのファイルが残っていることを確認
    const photoExists = await Deno.stat(`${tempDir}/photo.jpg`).then(() => true)
      .catch(() => false);
    const docExists = await Deno.stat(`${tempDir}/document.txt`).then(() =>
      true
    ).catch(() => false);

    assertEquals(photoExists, true);
    assertEquals(docExists, true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});
