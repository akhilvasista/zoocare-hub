import "dotenv/config";
import express from "express";
import cors from "cors";
import mediaRoutes from "./routes/media.routes";
import path from "path";

const corsOrigin = process.env.CORS_URL;
if (!corsOrigin) {
  throw new Error("CORS_URL must be configured with the trusted frontend origin");
}

const app = express();

app.use(cors({
  origin: corsOrigin,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/media", mediaRoutes);

const port = Number(process.env.PORT ?? 5010);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port between 1 and 65535");
}

app.listen(port, () => {
  console.log(`Media service listening on port ${port}`);
});
