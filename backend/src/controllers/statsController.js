const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');
const {
  generateCacheKey,
  getFromCache,
  setInCache,
  invalidateCacheByPattern,
} = require('../config/cache');

const getStatsSummary = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Generate cache key
    const cacheKey = generateCacheKey(`stats_${userId}`);

    // Check cache first (cache for 10 minutes for stats)
    const cachedResponse = await getFromCache(cacheKey);
    if (cachedResponse) {
      return successResponse(res, cachedResponse, 'Stats retrieved successfully (cached)');
    }

    // Get total trips
    const totalTrips = await prisma.trip.count({
      where: { userId },
    });

    // Get total destinations
    const totalDestinations = await prisma.destination.count({
      where: {
        trip: { userId },
      },
    });

    // Get total photos
    const totalPhotos = await prisma.photo.count({
      where: {
        trip: { userId },
      },
    });

    // Get total bucket list items
    const totalBucketList = await prisma.bucketList.count({
      where: { userId },
    });

    // Get unique locations (countries/cities)
    const trips = await prisma.trip.findMany({
      where: { userId },
      select: { location: true },
    });

    const uniqueLocations = [...new Set(trips.map((trip) => trip.location))];

    // Get recent trips (last 5)
    const recentTrips = await prisma.trip.findMany({
      where: { userId },
      take: 5,
      orderBy: { startDate: 'desc' },
      select: {
        id: true,
        title: true,
        location: true,
        startDate: true,
        endDate: true,
      },
    });

    const statsData = {
      totalTrips,
      totalDestinations,
      totalPhotos,
      totalBucketList,
      uniqueLocations: uniqueLocations.length,
      recentTrips,
    };

    // Cache the response for 10 minutes
    await setInCache(cacheKey, statsData, 600);

    return successResponse(res, statsData, 'Statistics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStatsSummary,
};
