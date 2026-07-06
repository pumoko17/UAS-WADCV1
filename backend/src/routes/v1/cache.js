const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { clearCache, invalidateCache, getCacheStatus } = require('../../controllers/cacheController');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validator');


// All cache routes require authentication
router.use(auth);

/**
 * @swagger
 * /v1/cache/status:
 *   get:
 *     summary: Get cache statistics
 *     tags: [Cache Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cache statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 type:
 *                   type: string
 *                   enum: [redis, memory]
 *                 entries:
 *                   type: integer
 */
router.get('/status', getCacheStatus);

/**
 * @swagger
 * /v1/cache/clear:
 *   post:
 *     summary: Clear all cache
 *     tags: [Cache Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cache cleared
 */
router.post('/clear', clearCache);

/**
 * @swagger
 * /v1/cache/invalidate:
 *   post:
 *     summary: Invalidate cache by pattern
 *     tags: [Cache Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pattern
 *             properties:
 *               pattern:
 *                 type: string
 *                 example: trips
 *     responses:
 *       200:
 *         description: Cache invalidated
 */
router.post(
  '/invalidate',
  [
    body('pattern')
      .notEmpty()
      .withMessage('Pattern is required')
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Pattern must be between 1 and 100 characters'),
  ],
  validate,
  invalidateCache
);

module.exports = router;
