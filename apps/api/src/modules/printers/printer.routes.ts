
import { Router } from "express";

import * as controller from "./printer.controller.js";

import {
  registerPrinterSchema,
  updatePrinterStatusSchema,
} from "./printer.validation.js";

import { authenticateAgentRequest } from "../agents/agent.middleware.js";
import { z } from "zod";

const router = Router();

function validate(schema: z.ZodType) {
  return (req: any, res: any, next: any) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
    }

    req.body = result.data;
    next();
  };
}

// All printer endpoints require agent authentication.
router.use(authenticateAgentRequest);

// Register printer
router.post(
  "/register",
  validate(registerPrinterSchema),
  controller.registerPrinter
);

// List printers belonging to authenticated agent
router.get("/agent/me", controller.getAgentPrinters);

// Update printer status
router.patch(
  "/:id/status",
  validate(updatePrinterStatusSchema),
  controller.updatePrinterStatus
);

export default router;
