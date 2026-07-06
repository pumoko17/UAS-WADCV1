const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadPhoto, getPhotosByTrip, deletePhoto } = require('../controllers/photoController');
const auth = require('../middlewares/auth');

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

// Upload photo to trip
router.post('/trips/:tripId', upload.single('photo'), uploadPhoto);

// Get photos for a trip
router.get('/trips/:tripId', getPhotosByTrip);

// Delete photo
router.delete('/:id', deletePhoto);

module.exports = router;
