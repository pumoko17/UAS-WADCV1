const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getBucketList, addToBucketList, deleteFromBucketList } = require('../controllers/bucketListController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validator');

// All routes require authentication
router.use(auth);

// Get bucket list
router.get('/', getBucketList);

// Add to bucket list
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Destination name is required'),
  ],
  validate,
  addToBucketList
);

// Delete from bucket list
router.delete('/:id', deleteFromBucketList);

module.exports = router;
