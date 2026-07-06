const express = require('express');
const router = express.Router();
const { getStatsSummary } = require('../controllers/statsController');
const auth = require('../middlewares/auth');

// All routes require authentication
router.use(auth);

// Get statistics summary
router.get('/summary', getStatsSummary);

module.exports = router;
