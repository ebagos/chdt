/**
 * ファイル情報を表す型
 */
export interface FileInfo {
  /** ファイルの絶対パス */
  path: string;

  /** ファイル名(拡張子含む) */
  name: string;

  /** ファイルサイズ(バイト) */
  size: number;

  /** 最終更新日時 */
  mtime: Date;

  /** プレフィックス(グループ化用、後で追加される可能性) */
  prefix?: string;
}
