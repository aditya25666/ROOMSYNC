const express = require('express');
const {
  getPlans,
  payAgreement,
  purchasePlan
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/plans', getPlans);

router.use(protect);

router.post('/upgrade', purchasePlan);
router.post('/agreements/:id/pay', payAgreement);

module.exports = router;
