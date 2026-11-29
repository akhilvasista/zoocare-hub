import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server, Socket } from "socket.io";
import jwt, { JwtPayload } from "jsonwebtoken";
import SocketServer from "./socketHandle";
import { connectDB } from "./config/dbConfig";
import cookieParser from "cookie-parser";

const corsOrigin = process.env.CORS_URL;
const jwtSecret = process.env.JWT_SECRET;

if (!corsOrigin) {
  throw new Error("CORS_URL must be configured with the trusted frontend origin");
}

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters");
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

const getCookieToken = (cookieHeader: string | undefined): string | undefined => {
  if (!cookieHeader) return undefined;

  const tokenCookie = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="));

  if (!tokenCookie) return undefined;

  try {
    return decodeURIComponent(tokenCookie.slice("token=".length));
  } catch {
    return undefined;
  }
};

const authenticateSocket = (socket: Socket, next: (error?: Error) => void): void => {
  const authorization = socket.handshake.headers.authorization;
  const bearerToken = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : undefined;
  const token = socket.handshake.auth?.token as string | undefined
    ?? bearerToken
    ?? getCookieToken(socket.handshake.headers.cookie);

  if (!token) {
    next(new Error("Unauthorized"));
    return;
  }

  try {
    const decoded = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
    if (typeof decoded === "string" || typeof decoded.id !== "string" || !decoded.id) {
      next(new Error("Unauthorized"));
      return;
    }

    const role = (decoded as JwtPayload).role;
    if (role !== "farmer" && role !== "doctor") {
      next(new Error("Unauthorized"));
      return;
    }

    socket.data.userId = decoded.id;
    socket.data.role = role;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
};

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

  io.use(authenticateSocket);

  io.on("connection", (socket) => {
    console.log("Authenticated video call client connected");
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
