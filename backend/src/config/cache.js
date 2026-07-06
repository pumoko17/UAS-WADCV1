const Redis = require('redis');
const { logger } = require('./logger');

/**
 * Cache strategy implementation
 * Uses Redis for distributed caching, falls back to in-memory cache
 */

let redisClient = null;
const memoryCache = new Map();

/**
 * Initialize cache client
 */
const initializeCache = async () => {
  // Skip Redis connection in test mode
  if (process.env.NODE_ENV === 'test') {
    logger.info({
      message: 'Test mode: Using memory cache only',
    });
    return 'memory';
  }

  if (!redisClient) {
    try {
      redisClient = Redis.createClient({
        socket: {
          host: process.env.REDIS_HOST || 'localhost',
          port: process.env.REDIS_PORT || 6379,
          reconnectStrategy: false, // Disable automatic reconnection
        },
        legacyMode: true,
      });

      redisClient.on('error', (err) => {
        logger.warn({
          message: 'Redis connection error, falling back to memory cache',
          error: err.message,
        });
      });

      // Add connection timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Redis connection timeout')), 3000);
      });

      await Promise.race([redisClient.connect(), timeoutPromise]);
      logger.info({
        message: 'Redis cache connected',
      });
    } catch (error) {
      logger.warn({
        message: 'Failed to connect to Redis, using memory cache',
        error: error.message,
      });
      redisClient = null;
    }
  }

  return redisClient ? 'redis' : 'memory';
};

/**
 * Generate cache key from endpoint and parameters
 */
const generateCacheKey = (endpoint, params = {}) => {
  const paramString = JSON.stringify(params);
  return `cache:${endpoint}:${Buffer.from(paramString).toString('base64')}`;
};

/**
 * Get value from cache
 */
const getFromCache = async (key) => {
  try {
    if (redisClient) {
      const value = await redisClient.get(key);
      if (value) {
        logger.debug({ message: 'Cache hit', key });
        return JSON.parse(value);
      }
    } else {
      const value = memoryCache.get(key);
      if (value && (!value.expiresAt || value.expiresAt > Date.now())) {
        logger.debug({ message: 'Memory cache hit', key });
        return value.data;
      }
      memoryCache.delete(key);
    }
  } catch (error) {
    logger.warn({
      message: 'Cache retrieval failed',
      key,
      error: error.message,
    });
  }

  return null;
};

/**
 * Set value in cache with TTL
 */
const setInCache = async (key, value, ttlSeconds = 300) => {
  try {
    if (redisClient) {
      await redisClient.setex(
        key,
        ttlSeconds,
        JSON.stringify(value)
      );
      logger.debug({
        message: 'Stored in Redis cache',
        key,
        ttl: ttlSeconds,
      });
    } else {
      memoryCache.set(key, {
        data: value,
        expiresAt: Date.now() + ttlSeconds * 1000,
      });
      logger.debug({
        message: 'Stored in memory cache',
        key,
        ttl: ttlSeconds,
      });
    }
  } catch (error) {
    logger.warn({
      message: 'Cache storage failed',
      key,
      error: error.message,
    });
  }
};

/**
 * Delete cache entry
 */
const deleteFromCache = async (key) => {
  try {
    if (redisClient) {
      await redisClient.del(key);
      logger.debug({ message: 'Deleted from Redis cache', key });
    } else {
      memoryCache.delete(key);
      logger.debug({ message: 'Deleted from memory cache', key });
    }
  } catch (error) {
    logger.warn({
      message: 'Cache deletion failed',
      key,
      error: error.message,
    });
  }
};

/**
 * Invalidate cache by pattern
 */
const invalidateCacheByPattern = async (pattern) => {
  try {
    if (redisClient) {
      const keys = await redisClient.keys(`cache:${pattern}:*`);
      if (keys.length > 0) {
        await redisClient.del(keys);
        logger.debug({
          message: 'Invalidated Redis cache by pattern',
          pattern,
          count: keys.length,
        });
      }
    } else {
      let count = 0;
      for (const [key] of memoryCache) {
        if (key.includes(`cache:${pattern}:`)) {
          memoryCache.delete(key);
          count++;
        }
      }
      if (count > 0) {
        logger.debug({
          message: 'Invalidated memory cache by pattern',
          pattern,
          count,
        });
      }
    }
  } catch (error) {
    logger.warn({
      message: 'Cache pattern invalidation failed',
      pattern,
      error: error.message,
    });
  }
};

/**
 * Clear all cache
 */
const clearAllCache = async () => {
  try {
    if (redisClient) {
      const keys = await redisClient.keys('cache:*');
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
      logger.info({
        message: 'Cleared all Redis cache',
      });
    } else {
      memoryCache.clear();
      logger.info({
        message: 'Cleared all memory cache',
      });
    }
  } catch (error) {
    logger.error({
      message: 'Failed to clear cache',
      error: error.message,
    });
  }
};

/**
 * Cache middleware for Express
 * Usage: app.get('/api/endpoint', cacheMiddleware(300), controller)
 */
const cacheMiddleware = (ttlSeconds = 300) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Skip cache for certain parameters or users
    if (req.query.nocache === 'true') {
      return next();
    }

    const cacheKey = generateCacheKey(req.originalUrl);

    try {
      const cachedData = await getFromCache(cacheKey);
      if (cachedData) {
        return res.json(cachedData);
      }
    } catch (error) {
      logger.warn({
        message: 'Cache middleware error',
        error: error.message,
      });
    }

    // Override res.json to cache response
    const originalJson = res.json.bind(res);
    res.json = function (data) {
      // Only cache successful responses
      if (res.statusCode === 200) {
        setInCache(cacheKey, data, ttlSeconds);
      }
      return originalJson(data);
    };

    next();
  };
};

/**
 * Get cache statistics
 */
const getCacheStats = async () => {
  try {
    if (redisClient) {
      const info = await redisClient.info('stats');
      return {
        type: 'redis',
        info: info,
      };
    } else {
      const stats = {
        type: 'memory',
        entries: memoryCache.size,
        memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024, // MB
      };
      return stats;
    }
  } catch (error) {
    logger.error({
      message: 'Failed to get cache statistics',
      error: error.message,
    });
    return null;
  }
};

/**
 * Clean up expired memory cache entries
 */
const cleanupMemoryCache = () => {
  const now = Date.now();
  let count = 0;

  for (const [key, value] of memoryCache) {
    if (value.expiresAt && value.expiresAt < now) {
      memoryCache.delete(key);
      count++;
    }
  }

  if (count > 0) {
    logger.debug({
      message: 'Cleaned up expired memory cache entries',
      count,
    });
  }
};

// Clean up memory cache periodically (every 5 minutes)
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupMemoryCache, 5 * 60 * 1000);
}

module.exports = {
  initializeCache,
  generateCacheKey,
  getFromCache,
  setInCache,
  deleteFromCache,
  invalidateCacheByPattern,
  clearAllCache,
  cacheMiddleware,
  getCacheStats,
  cleanupMemoryCache,
};
