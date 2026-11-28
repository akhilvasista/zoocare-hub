import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/dbConfig";
import authRoutes from "./routes/auth.routes";
import cookieParser from "cookie-parser";
import path from "path";
import { assertJwtConfiguration } from "./Utils/jwt.util";

dotenv.config();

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

const startServer = async (): Promise<void> => {
  // Validate required configuration and establish the database connection
  // before accepting any incoming requests.
  assertJwtConfiguration();
  await connectDB();

  const port = Number(process.env.PORT ?? 5000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port between 1 and 65535");
  }

  app.listen(port, () => {
    console.log(`Authentication service listening on port ${port}`);
  });
};

void startServer().catch((error: unknown) => {
  console.error("Authentication service failed to start:", error);
  process.exit(1);
});
