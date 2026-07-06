const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getDestinationsByTrip, addDestination, updateDestination, deleteDestination } = require('../controllers/destinationController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validator');

// All routes require authentication
router.use(auth);

// Get destinations for a trip
router.get('/trips/:tripId', getDestinationsByTrip);

// Add destination to trip
router.post(
  '/trips/:tripId',
  [
    body('name').notEmpty().withMessage('Destination name is required'),
  ],
  validate,
  addDestination
);

// Update destination
router.patch(
  '/:id',
  [
    body('name').optional().notEmpty().withMessage('Destination name cannot be empty'),
  ],
  validate,
  updateDestination
);

// Delete destination
router.delete('/:id', deleteDestination);

module.exports = router;
