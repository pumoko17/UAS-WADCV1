const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const tripRoutes = require('./trips');
const destinationRoutes = require('./destinations');
const photoRoutes = require('./photos');
const bucketListRoutes = require('./bucketList');
const statsRoutes = require('./stats');
const cacheRoutes = require('./cache');

router.use('/auth', authRoutes);
router.use('/trips', tripRoutes);
router.use('/destinations', destinationRoutes);
router.use('/photos', photoRoutes);
router.use('/bucket-list', bucketListRoutes);
router.use('/stats', statsRoutes);
router.use('/cache', cacheRoutes);

module.exports = router;
