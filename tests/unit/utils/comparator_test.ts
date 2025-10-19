import { assertEquals } from "https://deno.land/std@0.210.0/assert/mod.ts";
import {
  compareByMtime,
  compareBySize,
  compareBySizeThenMtime,
} from "@/utils/comparator.ts";
import type { FileInfo } from "@/models/file-info.ts";

Deno.test("compareBySize - サイズが大きいほうが優先（降順）", () => {
  const fileA: FileInfo = {
    path: "/a",
    name: "a.txt",
    size: 100,
    mtime: new Date(),
  };
  const fileB: FileInfo = {
    path: "/b",
    name: "b.txt",
    size: 50,
    mtime: new Date(),
  };

  assertEquals(compareBySize(fileA, fileB), -1); // A > B
  assertEquals(compareBySize(fileB, fileA), 1); // B < A
});

Deno.test("compareBySize - サイズが同じ場合は0", () => {
  const fileA: FileInfo = {
    path: "/a",
    name: "a.txt",
    size: 100,
    mtime: new Date(),
  };
  const fileB: FileInfo = {
    path: "/b",
    name: "b.txt",
    size: 100,
    mtime: new Date(),
  };

  assertEquals(compareBySize(fileA, fileB), 0);
});

Deno.test("compareByMtime - 更新日時が新しいほうが優先（降順）", () => {
  const now = new Date();
  const past = new Date(now.getTime() - 1000);

  const fileA: FileInfo = {
    path: "/a",
    name: "a.txt",
    size: 100,
    mtime: now,
  };
  const fileB: FileInfo = {
    path: "/b",
    name: "b.txt",
    size: 100,
    mtime: past,
  };

  assertEquals(compareByMtime(fileA, fileB), -1); // A > B (newer)
  assertEquals(compareByMtime(fileB, fileA), 1); // B < A (older)
});

Deno.test("compareByMtime - 更新日時が同じ場合は0", () => {
  const now = new Date();

  const fileA: FileInfo = {
    path: "/a",
    name: "a.txt",
    size: 100,
    mtime: now,
  };
  const fileB: FileInfo = {
    path: "/b",
    name: "b.txt",
    size: 100,
    mtime: now,
  };

  assertEquals(compareByMtime(fileA, fileB), 0);
});

Deno.test("compareBySizeThenMtime - サイズで優先される", () => {
  const fileA: FileInfo = {
    path: "/a",
    name: "a.txt",
    size: 200,
    mtime: new Date("2020-01-01"),
  };
  const fileB: FileInfo = {
    path: "/b",
    name: "b.txt",
    size: 100,
    mtime: new Date("2025-01-01"),
  };

  // サイズが大きいAが優先（たとえBのほうが新しくても）
  assertEquals(compareBySizeThenMtime(fileA, fileB), -1);
});

Deno.test("compareBySizeThenMtime - サイズが同じなら更新日時で比較", () => {
  const now = new Date();
  const past = new Date(now.getTime() - 1000);

  const fileA: FileInfo = {
    path: "/a",
    name: "a.txt",
    size: 100,
    mtime: now,
  };
  const fileB: FileInfo = {
    path: "/b",
    name: "b.txt",
    size: 100,
    mtime: past,
  };

  // サイズが同じなので更新日時で比較、Aのほうが新しい
  assertEquals(compareBySizeThenMtime(fileA, fileB), -1);
});

Deno.test("compareBySizeThenMtime - サイズも更新日時も同じならパスで比較", () => {
  const now = new Date();

  const fileA: FileInfo = {
    path: "/a/file.txt",
    name: "file.txt",
    size: 100,
    mtime: now,
  };
  const fileB: FileInfo = {
    path: "/b/file.txt",
    name: "file.txt",
    size: 100,
    mtime: now,
  };

  // パスの辞書順（昇順）で比較: /a < /b
  assertEquals(compareBySizeThenMtime(fileA, fileB), -1);
  assertEquals(compareBySizeThenMtime(fileB, fileA), 1);
});

Deno.test("compareBySizeThenMtime - 完全に同じファイルは0", () => {
  const now = new Date();

  const fileA: FileInfo = {
    path: "/same/file.txt",
    name: "file.txt",
    size: 100,
    mtime: now,
  };
  const fileB: FileInfo = {
    path: "/same/file.txt",
    name: "file.txt",
    size: 100,
    mtime: now,
  };

  assertEquals(compareBySizeThenMtime(fileA, fileB), 0);
});

Deno.test("compareBySizeThenMtime - Array.sortで正しく動作する", () => {
  const now = new Date();
  const past = new Date(now.getTime() - 1000);

  const files: FileInfo[] = [
    { path: "/c", name: "c.txt", size: 50, mtime: now },
    { path: "/a", name: "a.txt", size: 200, mtime: past },
    { path: "/b", name: "b.txt", size: 100, mtime: now },
  ];

  files.sort(compareBySizeThenMtime);

  // サイズの降順にソートされる
  assertEquals(files[0].path, "/a"); // size 200
  assertEquals(files[1].path, "/b"); // size 100
  assertEquals(files[2].path, "/c"); // size 50
});
