const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');

const Redis = require('redis');

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = Number(process.env.REDIS_PORT || 6379);

const redisClient = Redis.createClient({
  host: redisHost,
  port: redisPort,
});

let generalLimiter;
let authLimiter;

// Jika Redis tidak tersedia, fallback ke in-memory store agar app tetap jalan
const useRedis = process.env.USE_REDIS_RATE_LIMIT === 'true' || process.env.USE_REDIS_RATE_LIMIT === '1';

if (useRedis) {
  redisClient.connect().catch(console.error);

  generalLimiter = rateLimit({
    store: new RedisStore({ sendCommand: redisClient.sendCommand.bind(redisClient) }),
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { success: false, message: 'Too many requests' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  authLimiter = rateLimit({
    store: new RedisStore({ sendCommand: redisClient.sendCommand.bind(redisClient) }),
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 auth requests per windowMs
    skipSuccessfulRequests: true, // Don't count successful requests
    message: { success: false, message: 'Too many authentication attempts' },
  });
} else {
  // fallback memory store
  generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: 'Too many requests' },
  });

  authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    message: { success: false, message: 'Too many authentication attempts' },
  });
}

module.exports = { generalLimiter, authLimiter, redisClient };

