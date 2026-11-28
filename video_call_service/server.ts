import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import SocketServer from "./socketHandle";
import { connectDB } from "./config/dbConfig";
import cookieParser from "cookie-parser";

const corsOrigin = process.env.CORS_URL;

if (!corsOrigin) {
  throw new Error("CORS_URL must be configured with the trusted frontend origin");
}

const app = express();

app.use(cors({
  origin: corsOrigin,
  credentials: true,
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.status(200).send("Video call service is running");
});

const startServer = async (): Promise<void> => {
  await connectDB();

  const port = Number(process.env.PORT ?? 5009);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port between 1 and 65535");
  }

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    pingTimeout: 60000,
    cors: {
      origin: corsOrigin,
      methods: ["GET", "POST"],
      credentials: true,
    },
    path: "/socket.io",
  });

  io.on("connection", (socket) => {
    console.log("Video call client connected");
    SocketServer(socket, io);
  });

  httpServer.listen(port, () => {
    console.log(`Video call service listening on port ${port}`);
  });
};

void startServer().catch((error: unknown) => {
  console.error("Video call service failed to start:", error);
  process.exit(1);
});
