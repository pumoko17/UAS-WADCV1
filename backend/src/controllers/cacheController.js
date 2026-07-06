const { successResponse, errorResponse } = require('../utils/response');
const {
  clearAllCache,
  invalidateCacheByPattern,
  getCacheStats,
} = require('../config/cache');
const { logger } = require('../config/logger');

/**
 * Cache management controller
 * These endpoints should only be accessible by admins
 */

const clearCache = async (req, res, next) => {
  try {
    await clearAllCache();
    logger.info({
      message: 'Cache cleared by user',
      userId: req.user.userId,
    });
    return successResponse(res, null, 'All cache cleared successfully');
  } catch (error) {
    next(error);
  }
};

const invalidateCache = async (req, res, next) => {
  try {
    const { pattern } = req.body;

    if (!pattern) {
      return errorResponse(res, 'Pattern is required', 400);
    }

    await invalidateCacheByPattern(pattern);
    logger.info({
      message: 'Cache invalidated by pattern',
      pattern,
      userId: req.user.userId,
    });

    return successResponse(res, null, `Cache invalidated for pattern: ${pattern}`);
  } catch (error) {
    next(error);
  }
};

const getCacheStatus = async (req, res, next) => {
  try {
    const stats = await getCacheStats();
    return successResponse(res, stats, 'Cache statistics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  clearCache,
  invalidateCache,
  getCacheStatus,
};
