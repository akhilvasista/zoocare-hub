import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/dbConfig";
import cookieParser from "cookie-parser";
import appointmentRoutes from "./routes/doctor.routes";
import feedbackRoutes from "./routes/feedback.routes";
import bookingRoutes from "./routes/appointment.route";
import consultationFeeRoutes from "./routes/consultationFee.routes";
import bloodRequestRoutes from "./routes/bloodRequest.routes";
import path from "path";
dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CORS_URL,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "50mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/doctor", appointmentRoutes);
app.use("/api", feedbackRoutes);
app.use("/api/appointment", bookingRoutes);
app.use("/api/consultation-fee", consultationFeeRoutes);
app.use("/api/bloodrequest", bloodRequestRoutes);

const startServer = async (): Promise<void> => {
  await connectDB();

  const port = Number(process.env.PORT ?? 5002);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port between 1 and 65535");
  }

  app.listen(port, () => {
    console.log(`Service listening on port ${port}`);
  });
};

void startServer().catch((error: unknown) => {
  console.error("Service failed to start:", error);
  process.exit(1);
});
