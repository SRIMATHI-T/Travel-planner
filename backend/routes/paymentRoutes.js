const express = require('express');
const { createRazorpayOrder, verifyRazorpayPayment, refundRazorpay } = require('../controllers/paymentController');

const router = express.Router();

router.post('/payments/razorpay/create', createRazorpayOrder);
router.post('/payments/razorpay/verify', verifyRazorpayPayment);
router.post('/payments/razorpay/refund', refundRazorpay);

module.exports = router;