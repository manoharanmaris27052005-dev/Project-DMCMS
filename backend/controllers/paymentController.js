const razorpay = require("../config/razorpay");
const crypto = require("crypto");


// ===============================
// Create Order
// ===============================
exports.createOrder = async (req, res) => {

    try {

        const { amount } = req.body;

        const options = {
            amount: Number(amount) * 100,
            currency: "INR",
            receipt: "receipt_" + Date.now(),
            payment_capture: 1
        };

        const order = await razorpay.orders.create(options);

        console.log("Created Order:", order);

        res.json(order);

    } catch (error) {

        console.log("Payment Error:", error);

        res.status(500).json({
            message: "Payment error"
        })

    }

}


// ===============================
// Get Razorpay Key
// ===============================
exports.getKey = (req, res) => {

console.log("Sending Razor Key:", process.env.RAZORPAY_KEY_ID);

res.json({
key: process.env.RAZORPAY_KEY_ID
})

}



// ===============================
// Verify Payment
// ===============================
exports.verify = async (req, res) => {

    try {

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            campaign_id
        } = req.body;

        const sign = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {

            console.log("Payment Verified");

            // TODO: Save purchase to DB

            res.json({
                success: true
            });

        } else {

            res.json({
                success: false
            });

        }

    } catch (error) {

        console.log("Verify Error:", error);

        res.json({
            success: false
        });

    }
console.log("Key:", process.env.RAZORPAY_KEY_ID); 
}