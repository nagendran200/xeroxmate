
import { Router } from "express";
import * as controller from "./shop.controller.js";
import {
  createShopSchema,
  updateShopSchema,
  shopStatusSchema,
} from "./shop.validation.js";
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

router.post("/", validate(createShopSchema), controller.createShop);

router.get("/", controller.getShops);

router.get("/slug/:slug", controller.getShopBySlug);

router.get("/:id", controller.getShopById);

router.patch("/:id", validate(updateShopSchema), controller.updateShop);

router.patch(
  "/:id/status",
  validate(shopStatusSchema),
  controller.updateShopStatus
);

export default router;
