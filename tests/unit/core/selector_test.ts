import {
  assertEquals,
  assertThrows,
} from "https://deno.land/std@0.210.0/assert/mod.ts";
import { selectBestFile, selectBestFiles } from "@/core/selector.ts";
import type { FileInfo } from "@/models/file-info.ts";

Deno.test("selectBestFile - 正常系: サイズが最大のファイルを選択", () => {
  const files: FileInfo[] = [
    {
      path: "/path/file1.txt",
      name: "file1.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/file2.txt",
      name: "file2.txt",
      size: 200,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/file3.txt",
      name: "file3.txt",
      size: 150,
      mtime: new Date("2020-01-01"),
    },
  ];

  const best = selectBestFile(files);

  assertEquals(best.path, "/path/file2.txt");
  assertEquals(best.size, 200);
});

Deno.test("selectBestFile - 正常系: サイズが同じ場合は更新日時が最新のファイルを選択", () => {
  const files: FileInfo[] = [
    {
      path: "/path/file1.txt",
      name: "file1.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/file2.txt",
      name: "file2.txt",
      size: 100,
      mtime: new Date("2021-01-01"),
    },
    {
      path: "/path/file3.txt",
      name: "file3.txt",
      size: 100,
      mtime: new Date("2019-01-01"),
    },
  ];

  const best = selectBestFile(files);

  assertEquals(best.path, "/path/file2.txt");
  assertEquals(best.mtime.getTime(), new Date("2021-01-01").getTime());
});

Deno.test("selectBestFile - 正常系: サイズと日時が同じ場合はパスの辞書順で最初", () => {
  const files: FileInfo[] = [
    {
      path: "/path/c.txt",
      name: "c.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/a.txt",
      name: "a.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/b.txt",
      name: "b.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
  ];

  const best = selectBestFile(files);

  assertEquals(best.path, "/path/a.txt");
});

Deno.test("selectBestFile - 正常系: 単一ファイルの場合はそれを返す", () => {
  const files: FileInfo[] = [
    {
      path: "/path/file.txt",
      name: "file.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
  ];

  const best = selectBestFile(files);

  assertEquals(best.path, "/path/file.txt");
});

Deno.test("selectBestFile - エラー系: 空配列でエラー", () => {
  const files: FileInfo[] = [];

  assertThrows(
    () => selectBestFile(files),
    Error,
    "空の配列からファイルを選択できません",
  );
});

Deno.test("selectBestFile - 正常系: 複雑な条件での選択", () => {
  const files: FileInfo[] = [
    {
      path: "/path/file1.txt",
      name: "file1.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/file2.txt",
      name: "file2.txt",
      size: 200,
      mtime: new Date("2019-01-01"),
    },
    {
      path: "/path/file3.txt",
      name: "file3.txt",
      size: 200,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/file4.txt",
      name: "file4.txt",
      size: 150,
      mtime: new Date("2021-01-01"),
    },
  ];

  const best = selectBestFile(files);

  // サイズ200が最大で、その中で日時が新しいfile3が選ばれる
  assertEquals(best.path, "/path/file3.txt");
});

Deno.test("selectBestFiles - 正常系: 各グループから最適なファイルを選択", () => {
  const groups = new Map<string, FileInfo[]>();

  groups.set("photo", [
    {
      path: "/path/photo1.jpg",
      name: "photo1.jpg",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/photo2.jpg",
      name: "photo2.jpg",
      size: 200,
      mtime: new Date("2020-01-01"),
    },
  ]);

  groups.set("doc", [
    {
      path: "/path/doc1.txt",
      name: "doc1.txt",
      size: 50,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/doc2.txt",
      name: "doc2.txt",
      size: 60,
      mtime: new Date("2020-01-01"),
    },
  ]);

  const bestFiles = selectBestFiles(groups);

  assertEquals(bestFiles.length, 2);
  assertEquals(bestFiles.some((f) => f.path === "/path/photo2.jpg"), true);
  assertEquals(bestFiles.some((f) => f.path === "/path/doc2.txt"), true);
});

Deno.test("selectBestFiles - 正常系: 空のMapは空配列を返す", () => {
  const groups = new Map<string, FileInfo[]>();
  const bestFiles = selectBestFiles(groups);

  assertEquals(bestFiles.length, 0);
});

Deno.test("selectBestFiles - 正常系: 単一グループ", () => {
  const groups = new Map<string, FileInfo[]>();

  groups.set("files", [
    {
      path: "/path/a.txt",
      name: "a.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/b.txt",
      name: "b.txt",
      size: 200,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/c.txt",
      name: "c.txt",
      size: 150,
      mtime: new Date("2020-01-01"),
    },
  ]);

  const bestFiles = selectBestFiles(groups);

  assertEquals(bestFiles.length, 1);
  assertEquals(bestFiles[0].path, "/path/b.txt");
});

Deno.test("selectBestFiles - 正常系: 複数グループの複雑な選択", () => {
  const groups = new Map<string, FileInfo[]>();

  groups.set("group1", [
    {
      path: "/path/g1_a.txt",
      name: "g1_a.txt",
      size: 100,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/g1_b.txt",
      name: "g1_b.txt",
      size: 100,
      mtime: new Date("2021-01-01"),
    },
  ]);

  groups.set("group2", [
    {
      path: "/path/g2_a.txt",
      name: "g2_a.txt",
      size: 200,
      mtime: new Date("2020-01-01"),
    },
    {
      path: "/path/g2_b.txt",
      name: "g2_b.txt",
      size: 150,
      mtime: new Date("2022-01-01"),
    },
  ]);

  groups.set("group3", [
    {
      path: "/path/g3_a.txt",
      name: "g3_a.txt",
      size: 50,
      mtime: new Date("2020-01-01"),
    },
  ]);

  const bestFiles = selectBestFiles(groups);

  assertEquals(bestFiles.length, 3);
  assertEquals(bestFiles.some((f) => f.path === "/path/g1_b.txt"), true); // 同サイズで日時が新しい
  assertEquals(bestFiles.some((f) => f.path === "/path/g2_a.txt"), true); // サイズが大きい
  assertEquals(bestFiles.some((f) => f.path === "/path/g3_a.txt"), true); // 単一ファイル
});
