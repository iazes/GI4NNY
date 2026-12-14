// In-memory adapter for unit tests. `files` is public so tests can corrupt a file on purpose.
import type { FileAdapter } from './adapter';

export class MemoryAdapter implements FileAdapter {
  files = new Map<string, string>();
  async read(name: string) { return this.files.get(name) ?? null; }
  async write(name: string, text: string) { this.files.set(name, text); }
  async rename(from: string, to: string) {
    const text = this.files.get(from);
    if (text === undefined) throw new Error(`File missing: ${from}`);
    this.files.set(to, text);
    this.files.delete(from);
  }
  async remove(name: string) { this.files.delete(name); }
  async exists(name: string) { return this.files.has(name); }
}
