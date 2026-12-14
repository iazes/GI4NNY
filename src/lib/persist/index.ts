// Picks the file adapter for the platform and opens the encrypted store.
import { isNative } from '../native/platform';
import { EncryptedFile } from './encrypted-file';
import { storeKey } from './key';

export async function openStoreFile(): Promise<EncryptedFile> {
  const fs = isNative()
    ? new (await import('./filesystem')).CapacitorFsAdapter()
    : new (await import('./indexeddb')).IndexedDbAdapter();
  return new EncryptedFile(fs, await storeKey());
}
