import express, { ErrorRequestHandler } from "express";
import multer from "multer";
import upload from "../middleware/upload";
import { uploadFile } from "../controllers/media.controller";

const router = express.Router();

router.post("/upload", (req, res, next) => {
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
}, uploadFile);

export default router;
