
import { Router } from "express";
import * as controller from "./agent.controller.js";
import { createAgentSchema } from "./agent.validation.js";
import { authenticateAgentRequest } from "./agent.middleware.js";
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

// Register a new agent
router.post(
  "/",
  validate(createAgentSchema),
  controller.createAgent
);

// List agents belonging to a shop
router.get(
  "/shop/:shopId",
  controller.getAgentsByShop
);

// Get agent details
router.get("/:id", controller.getAgentById);

// Secure agent heartbeat
router.post(
  "/heartbeat",
  authenticateAgentRequest,
  controller.heartbeat
);

export default router;
