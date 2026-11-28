import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/dbConfig";
import authRoutes from "./routes/auth.routes";
import cookieParser from "cookie-parser";
import path from "path";
import { assertJwtConfiguration } from "./Utils/jwt.util";

dotenv.config();

// Fail fast rather than starting an authentication service with a missing
// or weak signing secret.
assertJwtConfiguration();
connectDB();

const app = express();

app.use(
  cors({
    origin: process.env.CORS_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
