import type { Response } from "express";
import { instance } from "../config/razorpay";
import crypto from 'crypto';
import type { PaymentRequestInventory } from "../interfaces/payment/payment.reqType.js";
import type { PaymentConfirmRequestInventory } from "../interfaces/payment/payment.interface.js";
import type { Request } from 'express';
import { PaymentModel } from "../models/payment.model";

export const processPayment = async (req: PaymentRequestInventory, res: Response) => {
  const { amount, currency } = req.body;
    const options = {
        amount: Number(amount*100), // Convert to smallest currency unit
        currency: currency,
        // receipt: receipt,
    };
    try {
        const order = await instance.orders.create(options);
        res.status(200).json(order);
    }
    catch (error) {
        console.error("Error creating Razorpay order:", error);
        res.status(500).json({ error: "Failed to create order" });
    }
}

export const getRazorpayKey = async (req: Request, res: Response) : Promise<void> => {
    try {
        const key = process.env.RAZORPAY_API_KEY;
        if (!key) {
            res.status(500).json({ error: "Razorpay API key not found" });
            return;
        }
        res.status(200).json({ key });
        return;
    }
    catch (error) {
        console.error("Error retrieving Razorpay API key:", error);
        res.status(500).json({ error: "Failed to retrieve Razorpay API key" });
        return;
    }
}

export const paymentVerification = async (req: PaymentConfirmRequestInventory, res: Response) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, farmer_id } = req.body;
  const secret = process.env.RAZORPAY_API_SECRET;

  if (!secret) {
    res.status(500).json({ status: "failure", message: "Razorpay API secret not found" });
    return;
  }

  const body = razorpay_order_id + "|" + razorpay_payment_id;
  const expectedSignature = crypto.createHmac("sha256", secret)
    .update(body.toString())
    .digest("hex");

  const isValid = expectedSignature === razorpay_signature;

  try {
    const payment = new PaymentModel({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount: amount ? amount : 0, // optionally update after fetching from Razorpay if needed
      currency: "INR",
      status: isValid ? "success" : "failure",
      farmer_id
    });

    await payment.save();

    if (isValid) {
      res.status(200).json({
        status: "success",
        transactionId: razorpay_payment_id,
      });
    } else {
      res.status(400).json({
        status: "failure",
        message: "Invalid payment signature",
      });
    }
  } catch (err) {
    console.error("Error saving payment:", err);
    res.status(500).json({ status: "failure", message: "Server error" });
  }
};


export const refundPayment = async (req: Request, res: Response): Promise<void> => {
  const { farmer_id, appointment_id, razorpay_payment_id } = req.body;

  if (
    typeof farmer_id !== "string" ||
    typeof appointment_id !== "string" ||
    typeof razorpay_payment_id !== "string" ||
    !farmer_id.trim() ||
    !appointment_id.trim() ||
    !razorpay_payment_id.trim()
  ) {
    res.status(400).json({ message: "A farmer, appointment, and payment reference are required" });
    return;
  }

  let claimedPayment: import("../models/payment.model").IPayment | null = null;

  try {
    const payment = await PaymentModel.findOne({
      farmer_id,
      razorpay_payment_id,
      status: "success",
    });

    if (!payment) {
      res.status(404).json({ message: "Matching successful payment not found" });
      return;
    }

    // Atomically claim the refund so duplicate requests cannot refund twice.
    claimedPayment = await PaymentModel.findOneAndUpdate(
      {
        _id: payment._id,
        $or: [
          { refund_status: { $exists: false } },
          { refund_status: "failed" },
        ],
      },
      { $set: { refund_status: "processing" } },
      { new: true }
    );

    if (!claimedPayment) {
      res.status(409).json({ message: "A refund is already in progress or has been initiated" });
      return;
    }

    const refund = await instance.payments.refund(claimedPayment.razorpay_payment_id, {
      amount: claimedPayment.amount,
    });

    claimedPayment.refund_id = refund.id;
    claimedPayment.refund_status = "initiated";
    await claimedPayment.save();

    res.status(200).json({
      message: "Refund initiated",
      refund_id: refund.id,
      appointment_id,
    });
  } catch (error) {
    // A timeout or provider error can occur after Razorpay accepted the refund.
    // Keep the atomic claim in "processing" until reconciliation confirms the
    // provider outcome; releasing it here could allow a duplicate refund.
    console.error("Refund outcome requires reconciliation:", error);
    res.status(202).json({
      message: "Refund outcome is being verified; do not retry automatically",
      refundStatus: "processing",
      appointment_id,
    });
  }
};
