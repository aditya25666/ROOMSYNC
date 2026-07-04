const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  applyToListing, getApplications, selectApplicant, verifyOtp,
  rejectApplicant, withdrawApplication, getOwnerApplications,
  getTenantApplications, ownerConfirmWithOtp
} = require('../controllers/applicationController');
router.use(protect);
router.post('/apply', applyToListing);
router.get('/', getApplications);
router.get('/owner', getOwnerApplications);
router.get('/tenant', getTenantApplications);
router.patch('/:id/select', selectApplicant);
router.post('/:id/owner-confirm', ownerConfirmWithOtp);
router.post('/:id/verify', verifyOtp);
router.patch('/:id/reject', rejectApplicant);
router.delete('/:id/withdraw', withdrawApplication);
module.exports = router;
