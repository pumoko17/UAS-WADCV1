const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');
const { parsePaginationParams, buildPaginatedResponse } = require('../utils/pagination');
const {
  generateCacheKey,
  getFromCache,
  setInCache,
  invalidateCacheByPattern,
} = require('../config/cache');

const getDestinationsByTrip = async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.userId;

    // Verify trip belongs to user
    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId },
    });

    if (!trip) {
      return errorResponse(res, 'Trip not found', 404);
    }

    // Parse pagination parameters
    const { skip, take, page, limit } = parsePaginationParams(req.query, 20, 100);

    // Generate cache key
    const cacheKey = generateCacheKey(`destinations_${tripId}`, {
      page,
      limit,
    });

    // Check cache first
    const cachedResponse = await getFromCache(cacheKey);
    if (cachedResponse) {
      return successResponse(res, cachedResponse, 'Destinations retrieved successfully (cached)');
    }

    // Get total count for pagination metadata
    const total = await prisma.destination.count({ where: { tripId } });

    const destinations = await prisma.destination.findMany({
      where: { tripId },
      orderBy: { createdAt: 'asc' },
      skip,
      take,
    });

    const paginatedResponse = buildPaginatedResponse(destinations, page, limit, total);

    // Cache the response for 5 minutes
    await setInCache(cacheKey, paginatedResponse, 300);

    return successResponse(res, paginatedResponse, 'Destinations retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const addDestination = async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const { name, description } = req.body;
    const userId = req.user.userId;

    // Verify trip belongs to user
    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId },
    });

    if (!trip) {
      return errorResponse(res, 'Trip not found', 404);
    }

    const destination = await prisma.destination.create({
      data: {
        name,
        description,
        tripId,
      },
    });

    // Invalidate destinations cache for this trip
    await invalidateCacheByPattern(`destinations_${tripId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, destination, 'Destination added successfully', 201);
  } catch (error) {
    next(error);
  }
};

const updateDestination = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const userId = req.user.userId;

    // Verify destination belongs to user's trip
    const destination = await prisma.destination.findFirst({
      where: {
        id,
        trip: { userId },
      },
    });

    if (!destination) {
      return errorResponse(res, 'Destination not found', 404);
    }

    const updatedDestination = await prisma.destination.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
      },
    });

    // Invalidate destinations cache for this trip
    await invalidateCacheByPattern(`destinations_${destination.tripId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, updatedDestination, 'Destination updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteDestination = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Verify destination belongs to user's trip
    const destination = await prisma.destination.findFirst({
      where: {
        id,
        trip: { userId },
      },
    });

    if (!destination) {
      return errorResponse(res, 'Destination not found', 404);
    }

    await prisma.destination.delete({
      where: { id },
    });

    // Invalidate destinations cache for this trip
    await invalidateCacheByPattern(`destinations_${destination.tripId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, null, 'Destination deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDestinationsByTrip,
  addDestination,
  updateDestination,
  deleteDestination,
};
