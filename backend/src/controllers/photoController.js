const prisma = require('../config/database');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinary');
const { successResponse, errorResponse } = require('../utils/response');
const { parsePaginationParams, buildPaginatedResponse } = require('../utils/pagination');
const {
  generateCacheKey,
  getFromCache,
  setInCache,
  invalidateCacheByPattern,
} = require('../config/cache');

const uploadPhoto = async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const { caption } = req.body;
    const userId = req.user.userId;

    // Verify trip belongs to user
    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId },
    });

    if (!trip) {
      return errorResponse(res, 'Trip not found', 404);
    }

    if (!req.file) {
      return errorResponse(res, 'No file uploaded', 400);
    }

    // Upload to Cloudinary
    const uploadResult = await uploadToCloudinary(req.file);

    // Save photo to database
    const photo = await prisma.photo.create({
      data: {
        url: uploadResult.url,
        caption: caption || null,
        tripId,
      },
    });

    // Invalidate photos cache for this trip
    await invalidateCacheByPattern(`photos_${tripId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, photo, 'Photo uploaded successfully', 201);
  } catch (error) {
    next(error);
  }
};

const getPhotosByTrip = async (req, res, next) => {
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
    const cacheKey = generateCacheKey(`photos_${tripId}`, {
      page,
      limit,
    });

    // Check cache first
    const cachedResponse = await getFromCache(cacheKey);
    if (cachedResponse) {
      return successResponse(res, cachedResponse, 'Photos retrieved successfully (cached)');
    }

    // Get total count for pagination metadata
    const total = await prisma.photo.count({ where: { tripId } });

    const photos = await prisma.photo.findMany({
      where: { tripId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    const paginatedResponse = buildPaginatedResponse(photos, page, limit, total);

    // Cache the response for 5 minutes
    await setInCache(cacheKey, paginatedResponse, 300);

    return successResponse(res, paginatedResponse, 'Photos retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const deletePhoto = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Verify photo belongs to user's trip
    const photo = await prisma.photo.findFirst({
      where: {
        id,
        trip: { userId },
      },
    });

    if (!photo) {
      return errorResponse(res, 'Photo not found', 404);
    }

    // Delete from Cloudinary (extract public_id from URL)
    const publicId = photo.url.split('/').pop().split('.')[0];
    await deleteFromCloudinary(publicId);

    // Delete from database
    await prisma.photo.delete({
      where: { id },
    });

    // Invalidate photos cache for this trip
    await invalidateCacheByPattern(`photos_${photo.tripId}`);
    // Invalidate stats cache for this user
    await invalidateCacheByPattern(`stats_${userId}`);

    return successResponse(res, null, 'Photo deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadPhoto,
  getPhotosByTrip,
  deletePhoto,
};
