import multer, { MulterError } from "multer";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { Request, Response, NextFunction } from "express";

const uploadDir = path.join(__dirname, "..", "uploads");

fs.mkdirSync(uploadDir, { recursive: true });

const allowedImageTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDir);
  },
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

const fileFilter: multer.Options["fileFilter"] = (_req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const expectedMimeType = allowedImageTypes[extension];

  if (!expectedMimeType || file.mimetype.toLowerCase() !== expectedMimeType) {
    callback(new Error("Unsupported image type"));
    return;
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 20,
    parts: 21,
  },
});

export const uploadSingleImage = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  upload.single("govt_id_image")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof MulterError && error.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({ message: "Image must be 5 MB or smaller" });
      return;
    }

    if (error instanceof MulterError) {
      res.status(400).json({ message: "Invalid upload request" });
      return;
    }

    res.status(400).json({
      message: error instanceof Error ? error.message : "Invalid image upload",
    });
  });
};
