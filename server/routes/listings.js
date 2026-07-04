const express = require('express');
const {
  createListing,
  getListings,
  getListing,
  updateListing,
  deleteListing,
  getMyListings
} = require('../controllers/listingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public listings endpoint (no auth required for browsing)
router.get('/public', getListings);
router.get('/public/:id', getListing);

router.use(protect); // Routes below require auth

// Protected routes
router.route('/')
  .get(getListings)      // GET /api/listings - Get filtered listings
  .post(createListing);  // POST /api/listings - Create new listing

router.route('/my')
  .get(getMyListings);   // GET /api/listings/my - Owner's listings

router.route('/:id')
  .get(getListing)       // GET /api/listings/:id
  .patch(updateListing)  // PATCH /api/listings/:id
  .delete(deleteListing);// DELETE /api/listings/:id

module.exports = router;
