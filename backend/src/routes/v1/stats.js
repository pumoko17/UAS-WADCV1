const express = require('express');
const router = express.Router();
const { getStatsSummary } = require('../../controllers/statsController');
const auth = require('../../middlewares/auth');


// All routes require authentication
router.use(auth);

/**
 * @swagger
 * /v1/stats/summary:
 *   get:
 *     summary: Get travel statistics summary
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User travel statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalTrips:
 *                       type: integer
 *                       example: 5
 *                     totalDestinations:
 *                       type: integer
 *                       example: 15
 *                     totalPhotos:
 *                       type: integer
 *                       example: 120
 *                     totalBucketList:
 *                       type: integer
 *                       example: 10
 *                     uniqueLocations:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["Bali", "Jakarta", "Yogyakarta"]
 *                     recentTrips:
 *                       type: array
 *                       items:
 *                         type: object
 *       401:
 *         description: Unauthorized
 */

// Get statistics summary
router.get('/summary', getStatsSummary);

module.exports = router;
