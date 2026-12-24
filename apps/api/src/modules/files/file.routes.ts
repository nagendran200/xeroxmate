
import { Router } from "express";

import {
  uploadFile,
  uploadMiddleware,
  downloadFile,
} from "./file.controller.js";

import { authenticateAgentRequest } from "../agents/agent.middleware.js";

const router = Router();

// Development-only upload
router.post(
  "/upload",
  (_req, res, next) => {
    if (process.env.NODE_ENV === "production") {
      res.status(403).json({
        success: false,
        message: "Public uploads are not enabled",
      });
      return;
    }

    next();
  },
  uploadMiddleware,
  uploadFile
);

// Authenticated agent download
router.get(
  "/:fileId/download",
  authenticateAgentRequest,
  downloadFile
);

export default router;
