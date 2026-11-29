import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

const uploadRoot = path.resolve(__dirname, "../uploads");
const allowedTypes = new Map<string, string>([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
  [".pdf", "application/pdf"],
]);

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const requestedFolder = typeof req.query.folder === "string"
      ? req.query.folder
      : "others";

    if (!/^[a-zA-Z0-9_-]{1,50}$/.test(requestedFolder)) {
      cb(new Error("Invalid upload folder"), "");
      return;
    }

    const uploadPath = path.resolve(uploadRoot, requestedFolder);
    if (!uploadPath.startsWith(`${uploadRoot}${path.sep}`)) {
      cb(new Error("Invalid upload folder"), "");
      return;
    }

    try {
      fs.mkdirSync(uploadPath, { recursive: true });
      cb(null, uploadPath);
    } catch (error) {
      cb(error as Error, "");
    }
  },
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 5,
    parts: 6,
  },
  fileFilter: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const expectedMimeType = allowedTypes.get(extension);

    if (!expectedMimeType || file.mimetype !== expectedMimeType) {
      cb(new Error("Unsupported file type"));
      return;
    }

    cb(null, true);
  },
});

export default upload;
