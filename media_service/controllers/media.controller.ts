import { Request, Response } from "express";

export const uploadFile = (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const folder = typeof req.query.folder === "string" ? req.query.folder : "others";
  const fileUrl = `/uploads/${encodeURIComponent(folder)}/${encodeURIComponent(req.file.filename)}`;

  return res.status(201).json({
    message: "File uploaded successfully",
    url: fileUrl,
  });
};
