# Caching Strategy Implementation

## Overview
This document describes the comprehensive caching strategy implemented for the Travel Journal API to improve performance and reduce database load.

## Architecture

### Cache Types
1. **Redis Cache** - Primary caching layer (distributed, persistent)
2. **Memory Cache** - Fallback caching layer (in-process, non-persistent)
   - Automatically falls back when Redis is unavailable
   - Includes TTL-based expiration
   - Automatic cleanup every 5 minutes

### Cache Configuration
```env
REDIS_HOST=localhost              # Redis server host
REDIS_PORT=6379                   # Redis server port
CACHE_DEFAULT_TTL=300             # Default cache TTL: 5 minutes
CACHE_STATS_TTL=600               # Stats cache TTL: 10 minutes
CACHE_ENABLE=true                 # Enable/disable caching
```

## Implementation Details

### 1. Cache Utility (`backend/src/config/cache.js`)
Provides core caching functions:
- `initializeCache()` - Initialize Redis or memory cache
- `generateCacheKey(endpoint, params)` - Create unique cache keys
- `getFromCache(key)` - Retrieve cached value
- `setInCache(key, value, ttlSeconds)` - Store value with TTL
- `deleteFromCache(key)` - Remove single cache entry
- `invalidateCacheByPattern(pattern)` - Invalidate multiple entries by pattern
- `clearAllCache()` - Clear all cached data
- `cacheMiddleware(ttlSeconds)` - Express middleware for automatic caching
- `getCacheStats()` - Get cache statistics
- `cleanupMemoryCache()` - Clean expired entries (runs every 5 minutes)

### 2. Cache Management API (`backend/src/routes/v1/cache.js`)
Admin endpoints for cache management (all require authentication):
- `GET /api/v1/cache/status` - Get cache statistics
- `POST /api/v1/cache/clear` - Clear all cache
- `POST /api/v1/cache/invalidate` - Invalidate cache by pattern

### 3. Cache Controller (`backend/src/controllers/cacheController.js`)
Implements cache management endpoints for admin use.

## Cached Endpoints

### Trip Controller (`getAllTrips`)
- **Cache Key**: `trips_{userId}` + query params
- **TTL**: 5 minutes (300 seconds)
- **Invalidation**: On create/update/delete trip
- **Parameters Cached**: location, startDate, endDate, page, limit

### Destination Controller (`getDestinationsByTrip`)
- **Cache Key**: `destinations_{tripId}` + pagination
- **TTL**: 5 minutes (300 seconds)
- **Invalidation**: On add/update/delete destination
- **Parameters Cached**: page, limit

### Photo Controller (`getPhotosByTrip`)
- **Cache Key**: `photos_{tripId}` + pagination
- **TTL**: 5 minutes (300 seconds)
- **Invalidation**: On upload/delete photo
- **Parameters Cached**: page, limit

### Bucket List Controller (`getBucketList`)
- **Cache Key**: `bucketlist_{userId}` + pagination
- **TTL**: 5 minutes (300 seconds)
- **Invalidation**: On add/delete from bucket list
- **Parameters Cached**: page, limit

### Stats Controller (`getStatsSummary`)
- **Cache Key**: `stats_{userId}`
- **TTL**: 10 minutes (600 seconds)
- **Invalidation**: Manual (stats cache doesn't auto-invalidate on data changes)
- **Note**: Stats have longer TTL since they're computationally intensive

## Cache Invalidation Strategy

### Pattern-Based Invalidation
Cache entries are invalidated by pattern to ensure data consistency:

```javascript
// Invalidate all trips cache for a user when they create/update/delete a trip
await invalidateCacheByPattern(`trips_${userId}`);

// Invalidate all destinations cache for a specific trip
await invalidateCacheByPattern(`destinations_${tripId}`);

// Invalidate all photos cache for a specific trip
await invalidateCacheByPattern(`photos_${tripId}`);

// Invalidate bucket list cache for a user
await invalidateCacheByPattern(`bucketlist_${userId}`);
```

### Cache Bypass
Users can bypass cache for specific requests using query parameter:
```
GET /api/v1/trips?nocache=true
```

## Performance Benefits

1. **Reduced Database Load**
   - GET requests with same parameters use cached results
   - No repeated database queries for pagination

2. **Faster Response Times**
   - Cache hits return data in milliseconds
   - Especially beneficial for stats endpoint (computationally intensive)

3. **Scalability**
   - Redis supports distributed caching across multiple servers
   - Memory cache provides fallback for development

4. **Memory Efficiency**
   - TTL ensures old cache entries are automatically removed
   - Memory cache cleanup runs every 5 minutes

## Monitoring & Management

### Cache Statistics Endpoint
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/v1/cache/status
```

Response for Redis:
```json
{
  "data": {
    "type": "redis",
    "info": "..."
  },
  "message": "Cache statistics retrieved"
}
```

Response for Memory Cache:
```json
{
  "data": {
    "type": "memory",
    "entries": 25,
    "memoryUsage": 2.5
  },
  "message": "Cache statistics retrieved"
}
```

### Clear Cache
```bash
curl -X POST -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/v1/cache/clear
```

### Invalidate by Pattern
```bash
curl -X POST -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"pattern": "trips"}' \
  http://localhost:5000/api/v1/cache/invalidate
```

## Best Practices

1. **Always Invalidate After Mutations**
   - Clear relevant cache after CREATE/UPDATE/DELETE operations
   - Use pattern-based invalidation for efficiency

2. **Set Appropriate TTLs**
   - Critical data: 5 minutes (trips, photos, destinations)
   - Computed data: 10 minutes (stats)
   - Frequently changing data: 1-2 minutes

3. **Monitor Cache Hit Ratio**
   - Use `/api/v1/cache/status` endpoint to check cache efficiency
   - Adjust TTLs based on actual usage patterns

4. **Fallback Strategy**
   - Always have cache utility fall back to memory cache
   - Don't rely solely on Redis for critical features

## Troubleshooting

### Redis Connection Issues
If Redis is unavailable, the system automatically falls back to in-memory caching. Check logs:
```
WARN: Redis connection error, falling back to memory cache
```

### Stale Cache Data
If users see old data:
1. Clear cache: `POST /api/v1/cache/clear`
2. Check TTL settings in `.env`
3. Verify invalidation is happening on mutations

### Memory Usage Grows
The memory cache automatically cleans up expired entries every 5 minutes. If memory still grows:
1. Check for extremely long TTL settings
2. Monitor cache size with `/api/v1/cache/status`
3. Reduce TTL for high-volume endpoints

## Future Improvements

1. **Cache Warming**
   - Pre-populate cache on server startup
   - Cache frequently accessed data proactively

2. **Cache Analytics**
   - Track hit/miss ratio
   - Monitor which keys are most frequently accessed
   - Optimize TTL based on actual usage

3. **Distributed Caching**
   - Use Redis cluster for high-availability
   - Implement cache replication across servers

4. **Selective Caching**
   - Different TTLs for different users
   - Cache only for high-load endpoints
   - Skip cache for users with admin privileges
