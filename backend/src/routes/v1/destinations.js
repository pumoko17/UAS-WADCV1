const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getDestinationsByTrip, addDestination, updateDestination, deleteDestination } = require('../../controllers/destinationController');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validator');


// All routes require authentication
router.use(auth);

/**
 * @swagger
 * /v1/destinations/trips/{tripId}:
 *   get:
 *     summary: Get destinations for a trip with pagination
 *     tags: [Destinations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of destinations with pagination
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
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Destination'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       404:
 *         description: Trip not found
 */

// Get destinations for a trip
router.get('/trips/:tripId', getDestinationsByTrip);

/**
 * @swagger
 * /v1/destinations/trips/{tripId}:
 *   post:
 *     summary: Add a destination to a trip
 *     tags: [Destinations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Mount Bromo
 *               description:
 *                 type: string
 *                 example: Active volcano in East Java
 *     responses:
 *       201:
 *         description: Destination added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Destination'
 *       400:
 *         description: Validation error
 *       404:
 *         description: Trip not found
 */

// Add destination to trip
router.post(
  '/trips/:tripId',
  [
    body('name').notEmpty().withMessage('Destination name is required').trim().isLength({ min: 1, max: 100 }).withMessage('Destination name must be between 1 and 100 characters'),
    body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  ],
  validate,
  addDestination
);

/**
 * @swagger
 * /v1/destinations/{id}:
 *   patch:
 *     summary: Update a destination
 *     tags: [Destinations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Destination updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Destination'
 *       404:
 *         description: Destination not found
 */

// Update destination
router.patch(
  '/:id',
  [
    body('name').optional().notEmpty().withMessage('Destination name cannot be empty').trim().isLength({ min: 1, max: 100 }).withMessage('Destination name must be between 1 and 100 characters'),
    body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  ],
  validate,
  updateDestination
);

/**
 * @swagger
 * /v1/destinations/{id}:
 *   delete:
 *     summary: Delete a destination
 *     tags: [Destinations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Destination deleted successfully
 *       404:
 *         description: Destination not found
 */

// Delete destination
router.delete('/:id', deleteDestination);

module.exports = router;
