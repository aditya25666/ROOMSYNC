const express = require('express');
const { createOrUpdateRating, getUserRatings } = require('../controllers/ratingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/user/:userId', getUserRatings);
router.post('/', protect, createOrUpdateRating);

module.exports = router;
