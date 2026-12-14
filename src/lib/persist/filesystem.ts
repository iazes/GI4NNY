// Phone adapter: files in the app's private data directory (Directory.Data/gi4nny/).
// Android's file-based encryption and the app sandbox protect it; the content is AES-GCM encrypted too.
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import type { FileAdapter } from './adapter';

const DIR = Directory.Data;
const path = (name: string) => `gi4nny/${name}`;

export class CapacitorFsAdapter implements FileAdapter {
  async read(name: string) {
    try {
      const r = await Filesystem.readFile({ path: path(name), directory: DIR, encoding: Encoding.UTF8 });
      return typeof r.data === 'string' ? r.data : await r.data.text();
    } catch {
      return null; // missing file
    }
  }
  async write(name: string, text: string) {
    await Filesystem.writeFile({ path: path(name), directory: DIR, data: text, encoding: Encoding.UTF8, recursive: true });
  }
  async rename(from: string, to: string) {
    // Android's File.renameTo replaces the target in one step on the same volume.
    await Filesystem.rename({ from: path(from), to: path(to), directory: DIR, toDirectory: DIR });
  }
  async remove(name: string) {
    try {
      await Filesystem.deleteFile({ path: path(name), directory: DIR });
    } catch {
      /* already gone */
    }
  }
  async exists(name: string) {
    try {
      await Filesystem.stat({ path: path(name), directory: DIR });
      return true;
    } catch {
      return false;
    }
  }
}
