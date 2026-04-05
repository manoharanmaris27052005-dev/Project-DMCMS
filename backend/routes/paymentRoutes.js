const express = require("express");
const router = express.Router();

const payment = require("../controllers/paymentController");

router.post("/create-order", payment.createOrder);
router.get("/razorpay-key", payment.getKey);
router.post("/verify", payment.verify);

module.exports = router;