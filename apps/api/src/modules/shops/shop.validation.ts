
import { z } from "zod";

export const createShopSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  address: z.string().trim().max(500).optional(),
  phone: z.string().trim().max(20).optional(),
});

export const updateShopSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  slug: z.string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  address: z.string().trim().max(500).nullable().optional(),
  phone: z.string().trim().max(20).nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

export const shopStatusSchema = z.object({
  isActive: z.boolean(),
});
