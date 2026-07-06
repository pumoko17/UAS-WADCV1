const prisma = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');
const { parsePaginationParams, buildPaginatedResponse } = require('../utils/pagination');
const {
  generateCacheKey,
  getFromCache,
  setInCache,
  invalidateCacheByPattern,
} = require('../config/cache');

const getAllTrips = async (req, res, next) => {
  try {
    const { location, startDate, endDate } = req.query;
    const userId = req.user.userId;

    // Parse pagination parameters
    const { skip, take, page, limit } = parsePaginationParams(req.query, 10, 50);

    // Generate cache key based on query parameters
    const cacheKey = generateCacheKey(`trips_${userId}`, {
      location,
      startDate,
      endDate,
      page,
      limit,
    });

    // Check cache first
    const cachedResponse = await getFromCache(cacheKey);
    if (cachedResponse) {
      return successResponse(res, cachedResponse, 'Trips retrieved successfully (cached)');
    }

    const where = {
      userId,
      ...(location && { location: { contains: location, mode: 'insensitive' } }),
      ...(startDate && { startDate: { gte: new Date(startDate) } }),
      ...(endDate && { endDate: { lte: new Date(endDate) } }),
    };

    // Get total count for pagination metadata
    const total = await prisma.trip.count({ where });

    const trips = await prisma.trip.findMany({
      where,
      include: {
        destinations: true,
        photos: true,
        _count: {
          select: { destinations: true, photos: true },
        },
      },
      orderBy: { startDate: 'desc' },
      skip,
      take,
    });

    const paginatedResponse = buildPaginatedResponse(trips, page, limit, total);

    // Cache the response for 5 minutes
    await setInCache(cacheKey, paginatedResponse, 300);

    return successResponse(res, paginatedResponse, 'Trips retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getTripById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const trip = await prisma.trip.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        destinations: true,
        photos: true,
      },
    });

    if (!trip) {
      return errorResponse(res, 'Trip not found', 404);
    }

    return successResponse(res, trip, 'Trip retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const createTrip = async (req, res, next) => {
  try {
    const { title, description, startDate, endDate, location } = req.body;
    const userId = req.user.userId;

    const trip = await prisma.trip.create({
      data: {
        title,
        description,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        location,
        userId,
      },
      include: {
        destinations: true,
        photos: true,
      },
    });

    // Invalidate trips cache for this user
    await invalidateCacheByPattern(`trips_${userId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, trip, 'Trip created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const updateTrip = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, startDate, endDate, location } = req.body;
    const userId = req.user.userId;

    // Check if trip belongs to user
    const existingTrip = await prisma.trip.findFirst({
      where: { id, userId },
    });

    if (!existingTrip) {
      return errorResponse(res, 'Trip not found', 404);
    }

    const trip = await prisma.trip.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
        ...(location && { location }),
      },
      include: {
        destinations: true,
        photos: true,
      },
    });

    // Invalidate trips cache for this user
    await invalidateCacheByPattern(`trips_${userId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, trip, 'Trip updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteTrip = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check if trip belongs to user
    const existingTrip = await prisma.trip.findFirst({
      where: { id, userId },
    });

    if (!existingTrip) {
      return errorResponse(res, 'Trip not found', 404);
    }

    await prisma.trip.delete({
      where: { id },
    });

    // Invalidate trips cache for this user
    await invalidateCacheByPattern(`trips_${userId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, null, 'Trip deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
};
