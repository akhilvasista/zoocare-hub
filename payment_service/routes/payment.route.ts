import express from 'express';
import { timingSafeEqual } from 'crypto';
import { getRazorpayKey, paymentVerification, processPayment, refundPayment } from '../controllers/payment.controller';
import { authorizeRoleFarmer, protectFarmer } from '../middlewares/auth.middleware';
const router = express.Router();

const requirePaymentServiceToken: express.RequestHandler = (req, res, next) => {
  const configuredToken = process.env.PAYMENT_SERVICE_TOKEN;
  const suppliedToken = req.header("x-payment-service-token");

  if (!configuredToken || configuredToken.length < 32) {
    res.status(503).json({ message: "Payment service authentication is not configured" });
    return;
  }

  if (!suppliedToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const expected = Buffer.from(configuredToken);
  const supplied = Buffer.from(suppliedToken);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  next();
};

router.route("/razorpay/payment").post(protectFarmer, authorizeRoleFarmer("farmer"), processPayment);
router.route("/razorpay/getkey").get( protectFarmer, authorizeRoleFarmer("farmer"), getRazorpayKey);
router.route("/razorpay/paymentVerification").post(protectFarmer, authorizeRoleFarmer("farmer"), paymentVerification);
router.post("/refund", requirePaymentServiceToken, refundPayment);
export default router;