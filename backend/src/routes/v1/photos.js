const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const multer = require('multer');
const { uploadPhoto, getPhotosByTrip, deletePhoto } = require('../../controllers/photoController');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validator');


// Configure multer for memory storage (for Cloudinary)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// All routes require authentication
router.use(auth);

/**
 * @swagger
 * /v1/photos/trips/{tripId}:
 *   post:
 *     summary: Upload a photo to a trip
 *     tags: [Photos]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - photo
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *                 description: Image file (max 5MB)
 *               caption:
 *                 type: string
 *                 description: Photo caption
 *     responses:
 *       201:
 *         description: Photo uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Photo'
 *       400:
 *         description: Validation error or invalid file
 *       404:
 *         description: Trip not found
 */

// Upload photo to trip
router.post(
  '/trips/:tripId',
  upload.single('photo'),
  [
    body('caption').optional().trim().isLength({ max: 500 }).withMessage('Caption must be less than 500 characters'),
  ],
  validate,
  uploadPhoto
);

/**
 * @swagger
 * /v1/photos/trips/{tripId}:
 *   get:
 *     summary: Get photos for a trip with pagination
 *     tags: [Photos]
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
 *         description: List of photos with pagination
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
 *                         $ref: '#/components/schemas/Photo'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       404:
 *         description: Trip not found
 */

// Get photos for a trip
router.get('/trips/:tripId', getPhotosByTrip);

/**
 * @swagger
 * /v1/photos/{id}:
 *   delete:
 *     summary: Delete a photo
 *     tags: [Photos]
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
 *         description: Photo deleted successfully
 *       404:
 *         description: Photo not found
 */

// Delete photo
router.delete('/:id', deletePhoto);

module.exports = router;
