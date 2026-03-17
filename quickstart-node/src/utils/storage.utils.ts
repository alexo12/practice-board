// src/utils/storage.utils.ts
import { StorageService, SecureStorageService } from '@services/monday-code';
import { Unauthorized } from 'http-errors';

// Cache storage instances per user to avoid recreating on every request
const storageCache = new Map<string, { storage: StorageService; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export async function getStorageForUser(userId: string): Promise<StorageService> {
  // Check cache first
  const cached = storageCache.get(userId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.storage;
  }

  const userTokenData = await SecureStorageService.getInstance().get<any>(userId);
  const mondayAccessToken = userTokenData?.mondayToken?.access_token;

  if (!mondayAccessToken) {
    throw new Unauthorized('Not authorized, monday access token not found');
  }

  const storage = new StorageService(mondayAccessToken);

  // Cache with TTL
  storageCache.set(userId, {
    storage,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return storage;
}
