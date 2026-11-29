import express from "express";
import multer from "multer";
import fs from "fs/promises";
import path from "path";
import { timingSafeEqual } from "crypto";
import upload from "../middleware/upload";
import { uploadFile } from "../controllers/media.controller";

const signatures: Record<string, (buffer: Buffer) => boolean> = {
  ".jpg": (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  ".jpeg": (buffer) => buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  ".png": (buffer) => buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  ".webp": (buffer) => buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP",
  ".pdf": (buffer) => buffer.length >= 5 && buffer.toString("ascii", 0, 5) === "%PDF-",
};

const validateFileSignature = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!req.file) {
    res.status(400).json({ message: "No file uploaded" });
    return;
  }

  try {
    const fileBuffer = await fs.readFile(req.file.path);
    const extension = path.extname(req.file.originalname).toLowerCase();
    const validate = signatures[extension];

    if (!validate || !validate(fileBuffer)) {
      await fs.unlink(req.file.path).catch(() => undefined);
      res.status(400).json({ message: "File content does not match an allowed file type" });
      return;
    }

    next();
  } catch {
    await fs.unlink(req.file.path).catch(() => undefined);
    res.status(500).json({ message: "Unable to validate uploaded file" });
  }
};

const requireMediaServiceToken = (req: express.Request, res: express.Response, next: express.NextFunction): void => {
  const configuredToken = process.env.MEDIA_SERVICE_TOKEN;
  const suppliedToken = req.header("x-media-service-token");

  if (!configuredToken || configuredToken.length < 32) {
    res.status(503).json({ message: "Media service authentication is not configured" });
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

const router = express.Router();

router.post("/upload", requireMediaServiceToken, (req, res, next) => {
  upload.single("file")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      res.status(statusCode).json({ message: "Invalid upload request" });
      return;
    }

    res.status(400).json({
      message: error instanceof Error ? error.message : "Upload failed",
    });
  });
}, validateFileSignature, uploadFile);

export default router;
