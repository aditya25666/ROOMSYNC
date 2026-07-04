const express = require('express');
const {
  createAgreement,
  getAgreements,
  getAgreement,
  signAgreement,
  getMyAgreements,
  downloadAgreement
} = require('../controllers/agreementController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Create new agreement
router.post('/', createAgreement);

// Get all agreements (tenant/owner)
router.get('/', getAgreements);

// Get user's agreements
router.get('/my', getMyAgreements);

// Download agreement PDF
router.get('/:id/download', downloadAgreement);

// Get single agreement
router.get('/:id', getAgreement);

// Sign agreement (tenant or owner)
router.post('/:id/sign', signAgreement);

module.exports = router;
