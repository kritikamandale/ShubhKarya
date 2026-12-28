import Redis from 'ioredis';

const globalForRedis = globalThis as unknown as { redis: Redis | undefined };

export const redis =
  globalForRedis.redis ??
  new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => !process.env.REDIS_URL ? null : Math.min(times * 50, 2000),
    connectTimeout: 3000,
    commandTimeout: 3000,
    lazyConnect: true,
  });

redis.on('error',()=>{ /* Cache callers handle connection failures. */ })
if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis;

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    if(!process.env.REDIS_URL)return null;
    const raw = await redis.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds = 300,
): Promise<void> {
  try {
    if(!process.env.REDIS_URL)return;
    await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // Redis unavailable — degrade gracefully
  }
}

export async function cacheDel(...keys: string[]): Promise<void> {
  try {
    if (keys.length) await redis.del(...keys);
  } catch {
    // ignore
  }
}

export async function invalidateVendorListings() {
  if (!process.env.REDIS_URL) return;
  try {
    await redis.incr('vendor-list-version');
  } catch {
    console.error('Vendor list cache invalidation failed');
  }
}

export function vendorCacheKey(query: Record<string, unknown>): string {
  const sorted = JSON.stringify(query, Object.keys(query).sort());
  return `vendors:${Buffer.from(sorted).toString('base64url')}`;
}
