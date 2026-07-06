const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getBucketList, addToBucketList, deleteFromBucketList } = require('../../controllers/bucketListController');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validator');


// All routes require authentication
router.use(auth);

/**
 * @swagger
 * /v1/bucket-list:
 *   get:
 *     summary: Get bucket list with pagination
 *     tags: [Bucket List]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Bucket list with pagination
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
 *                         $ref: '#/components/schemas/BucketList'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 */

// Get bucket list
router.get('/', getBucketList);

/**
 * @swagger
 * /v1/bucket-list:
 *   post:
 *     summary: Add destination to bucket list
 *     tags: [Bucket List]
 *     security:
 *       - bearerAuth: []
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
 *                 example: Paris
 *               description:
 *                 type: string
 *                 example: Visit the Eiffel Tower
 *     responses:
 *       201:
 *         description: Destination added to bucket list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/BucketList'
 *       400:
 *         description: Validation error
 *       409:
 *         description: Destination already in bucket list
 */

// Add to bucket list
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Destination name is required').trim().isLength({ min: 1, max: 100 }).withMessage('Destination name must be between 1 and 100 characters'),
    body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  ],
  validate,
  addToBucketList
);

/**
 * @swagger
 * /v1/bucket-list/{id}:
 *   delete:
 *     summary: Delete destination from bucket list
 *     tags: [Bucket List]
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
 *         description: Destination removed from bucket list
 *       404:
 *         description: Bucket list item not found
 */

// Delete from bucket list
router.delete('/:id', deleteFromBucketList);

module.exports = router;
