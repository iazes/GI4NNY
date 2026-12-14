// A tiny text file store. The encrypted store only needs these five operations, so the same code
// runs on the phone (Capacitor Filesystem), in a browser (IndexedDB) and in tests (memory).

export interface FileAdapter {
  /** File text, or null when the file does not exist. */
  read(name: string): Promise<string | null>;
  write(name: string, text: string): Promise<void>;
  /** Replaces `to` with `from`. Must leave either the old or the new `to`, never a half-written one. */
  rename(from: string, to: string): Promise<void>;
  remove(name: string): Promise<void>;
  exists(name: string): Promise<boolean>;
}
