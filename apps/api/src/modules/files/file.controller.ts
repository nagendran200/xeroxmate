
import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import { uploadFileQuerySchema } from "./file.validation.js";
import {
  saveUploadedFile,
  getDownloadedFile,
  getStoragePath,
} from "./file.service.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      callback(new Error("Only PDF, JPEG and PNG files are allowed"));
      return;
    }

    callback(null, true);
  },
});

export const uploadMiddleware = upload.single("file");

export async function uploadFile(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const query = uploadFileQuerySchema.safeParse(req.query);

    if (!query.success) {
      res.status(400).json({
        success: false,
        message: "Invalid orderId",
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select a file",
      });
      return;
    }

    const result = await saveUploadedFile(
      req.file,
      query.data.orderId
    );

    res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function downloadFile(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const file = await getDownloadedFile(
      req.params.fileId as string
    );

    if (!file) {
      res.status(404).json({
        success: false,
        message: "File not found",
      });
      return;
    }

    const storagePath = getStoragePath(
      file.storageKey
    );

    res.download(storagePath, file.originalName);
  } catch (error) {
    next(error);
  }
}