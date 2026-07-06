const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');
const { parsePaginationParams, buildPaginatedResponse } = require('../utils/pagination');
const {
  generateCacheKey,
  getFromCache,
  setInCache,
  invalidateCacheByPattern,
} = require('../config/cache');

const getBucketList = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Parse pagination parameters
    const { skip, take, page, limit } = parsePaginationParams(req.query, 10, 50);

    // Generate cache key
    const cacheKey = generateCacheKey(`bucketlist_${userId}`, {
      page,
      limit,
    });

    // Check cache first
    const cachedResponse = await getFromCache(cacheKey);
    if (cachedResponse) {
      return successResponse(res, cachedResponse, 'Bucket list retrieved successfully (cached)');
    }

    // Get total count for pagination metadata
    const total = await prisma.bucketList.count({ where: { userId } });

    const bucketList = await prisma.bucketList.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    const paginatedResponse = buildPaginatedResponse(bucketList, page, limit, total);

    // Cache the response for 5 minutes
    await setInCache(cacheKey, paginatedResponse, 300);

    return successResponse(res, paginatedResponse, 'Bucket list retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const addToBucketList = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const userId = req.user.userId;

    // Check if destination already exists in user's bucket list
    const existingItem = await prisma.bucketList.findUnique({
      where: {
        userId_name: {
          userId,
          name,
        },
      },
    });

    if (existingItem) {
      return errorResponse(res, 'Destination already in bucket list', 409);
    }

    const bucketItem = await prisma.bucketList.create({
      data: {
        name,
        description,
        userId,
      },
    });

    // Invalidate bucket list cache for this user
    await invalidateCacheByPattern(`bucketlist_${userId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, bucketItem, 'Added to bucket list successfully', 201);
  } catch (error) {
    next(error);
  }
};

const deleteFromBucketList = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Verify item belongs to user
    const bucketItem = await prisma.bucketList.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!bucketItem) {
      return errorResponse(res, 'Bucket list item not found', 404);
    }

    await prisma.bucketList.delete({
      where: { id },
    });

    // Invalidate bucket list cache for this user
    await invalidateCacheByPattern(`bucketlist_${userId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, null, 'Removed from bucket list successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBucketList,
  addToBucketList,
  deleteFromBucketList,
};
