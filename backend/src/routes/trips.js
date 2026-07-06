const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAllTrips, getTripById, createTrip, updateTrip, deleteTrip } = require('../controllers/tripController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validator');

// All routes require authentication
router.use(auth);

// Get all trips with search/filter
router.get('/', getAllTrips);

// Get single trip
router.get('/:id', getTripById);

// Create trip
router.post(
  '/',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('location').notEmpty().withMessage('Location is required'),
  ],
  validate,
  createTrip
);

// Update trip
router.patch(
  '/:id',
  [
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('startDate').optional().isISO8601().withMessage('Valid start date is required'),
    body('endDate').optional().isISO8601().withMessage('Valid end date is required'),
    body('location').optional().notEmpty().withMessage('Location cannot be empty'),
  ],
  validate,
  updateTrip
);

// Delete trip
router.delete('/:id', deleteTrip);

module.exports = router;
