import { assertEquals } from "https://deno.land/std@0.210.0/assert/mod.ts";
import { groupByPrefix } from "@/core/grouper.ts";
import type { FileInfo } from "@/models/file-info.ts";

Deno.test("groupByPrefix - 正常系: プレフィックスでグループ化", () => {
  const files: FileInfo[] = [
    {
      path: "/path/photo_001.jpg",
      name: "photo_001.jpg",
      size: 100,
      mtime: new Date(),
    },
    {
      path: "/path/photo_002.jpg",
      name: "photo_002.jpg",
      size: 200,
      mtime: new Date(),
    },
    {
      path: "/path/doc_001.txt",
      name: "doc_001.txt",
      size: 50,
      mtime: new Date(),
    },
    {
      path: "/path/doc_002.txt",
      name: "doc_002.txt",
      size: 60,
      mtime: new Date(),
    },
  ];

  const groups = groupByPrefix(files, 5);

  assertEquals(groups.size, 2);
  assertEquals(groups.get("photo")?.length, 2);
  assertEquals(groups.get("doc_0")?.length, 2);
});

Deno.test("groupByPrefix - 正常系: 1ファイルのみのグループを除外", () => {
  const files: FileInfo[] = [
    {
      path: "/path/photo_001.jpg",
      name: "photo_001.jpg",
      size: 100,
      mtime: new Date(),
    },
    {
      path: "/path/photo_002.jpg",
      name: "photo_002.jpg",
      size: 200,
      mtime: new Date(),
    },
    {
      path: "/path/single.txt",
      name: "single.txt",
      size: 50,
      mtime: new Date(),
    },
  ];

  const groups = groupByPrefix(files, 5);

  // photo グループのみが残る（single は除外される）
  assertEquals(groups.size, 1);
  assertEquals(groups.get("photo")?.length, 2);
  assertEquals(groups.has("singl"), false);
});

Deno.test("groupByPrefix - 正常系: 空配列は空のMapを返す", () => {
  const files: FileInfo[] = [];
  const groups = groupByPrefix(files, 5);

  assertEquals(groups.size, 0);
});

Deno.test("groupByPrefix - 正常系: ファイル名が短い場合は全体をプレフィックスとする", () => {
  const files: FileInfo[] = [
    { path: "/path/a.jpg", name: "a.jpg", size: 100, mtime: new Date() },
    { path: "/path/a.png", name: "a.png", size: 200, mtime: new Date() },
    { path: "/path/ab.jpg", name: "ab.jpg", size: 150, mtime: new Date() },
  ];

  const groups = groupByPrefix(files, 5);

  // "a.jpg" と "a.png" は "a.jpg", "a.png" として別グループ（1ファイルずつなので除外）
  // "ab.jpg" も単独なので除外
  assertEquals(groups.size, 0);
});

Deno.test("groupByPrefix - 正常系: 同一プレフィックスの複数ファイル", () => {
  const files: FileInfo[] = [
    {
      path: "/path/IMG_001.jpg",
      name: "IMG_001.jpg",
      size: 100,
      mtime: new Date(),
    },
    {
      path: "/path/IMG_002.jpg",
      name: "IMG_002.jpg",
      size: 200,
      mtime: new Date(),
    },
    {
      path: "/path/IMG_003.jpg",
      name: "IMG_003.jpg",
      size: 300,
      mtime: new Date(),
    },
    {
      path: "/path/IMG_004.jpg",
      name: "IMG_004.jpg",
      size: 400,
      mtime: new Date(),
    },
  ];

  const groups = groupByPrefix(files, 3);

  assertEquals(groups.size, 1);
  assertEquals(groups.get("IMG")?.length, 4);
});

Deno.test("groupByPrefix - 正常系: UTF-8ファイル名の処理", () => {
  const files: FileInfo[] = [
    {
      path: "/path/写真_001.jpg",
      name: "写真_001.jpg",
      size: 100,
      mtime: new Date(),
    },
    {
      path: "/path/写真_002.jpg",
      name: "写真_002.jpg",
      size: 200,
      mtime: new Date(),
    },
    {
      path: "/path/文書_001.txt",
      name: "文書_001.txt",
      size: 50,
      mtime: new Date(),
    },
    {
      path: "/path/文書_002.txt",
      name: "文書_002.txt",
      size: 60,
      mtime: new Date(),
    },
  ];

  const groups = groupByPrefix(files, 3);

  assertEquals(groups.size, 2);
  assertEquals(groups.get("写真_")?.length, 2);
  assertEquals(groups.get("文書_")?.length, 2);
});

Deno.test("groupByPrefix - 正常系: compareLengthが0の場合", () => {
  const files: FileInfo[] = [
    { path: "/path/a.jpg", name: "a.jpg", size: 100, mtime: new Date() },
    { path: "/path/b.jpg", name: "b.jpg", size: 200, mtime: new Date() },
  ];

  const groups = groupByPrefix(files, 0);

  // プレフィックスが空文字列になり、すべてのファイルが1つのグループに入る
  assertEquals(groups.size, 1);
  assertEquals(groups.get("")?.length, 2);
});

Deno.test("groupByPrefix - 正常系: 異なるグループが混在", () => {
  const files: FileInfo[] = [
    {
      path: "/path/photo_a.jpg",
      name: "photo_a.jpg",
      size: 100,
      mtime: new Date(),
    },
    {
      path: "/path/photo_b.jpg",
      name: "photo_b.jpg",
      size: 200,
      mtime: new Date(),
    },
    {
      path: "/path/video_a.mp4",
      name: "video_a.mp4",
      size: 1000,
      mtime: new Date(),
    },
    {
      path: "/path/video_b.mp4",
      name: "video_b.mp4",
      size: 2000,
      mtime: new Date(),
    },
    {
      path: "/path/audio_a.mp3",
      name: "audio_a.mp3",
      size: 300,
      mtime: new Date(),
    },
    {
      path: "/path/audio_b.mp3",
      name: "audio_b.mp3",
      size: 400,
      mtime: new Date(),
    },
  ];

  const groups = groupByPrefix(files, 5);

  assertEquals(groups.size, 3);
  assertEquals(groups.get("photo")?.length, 2);
  assertEquals(groups.get("video")?.length, 2);
  assertEquals(groups.get("audio")?.length, 2);
});
