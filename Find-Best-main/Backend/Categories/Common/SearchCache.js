const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ENTRIES = 150;

const cache = new Map();
const inFlight = new Map();

const getCached = (key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
};

const setCached = (key, value, ttlMs = DEFAULT_TTL_MS) => {
  if (cache.size >= MAX_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
    }
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
};

/**
 * Caches non-empty scraper results by key and deduplicates concurrent in-flight
 * calls for the exact same key.
 */
const cached = async (key, fn, ttlMs = DEFAULT_TTL_MS) => {
  const hit = getCached(key);
  if (hit !== null) return hit;

  if (inFlight.has(key)) {
    return inFlight.get(key);
  }

  const promise = (async () => {
    const result = await fn();
    const shouldCache = Array.isArray(result) ? result.length > 0 : Boolean(result);
    if (shouldCache) {
      setCached(key, result, ttlMs);
    }
    return result;
  })().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, promise);
  return promise;
};

module.exports = { getCached, setCached, cached };
