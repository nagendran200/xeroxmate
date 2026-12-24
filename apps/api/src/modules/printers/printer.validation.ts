
import { z } from "zod";

export const registerPrinterSchema = z.object({
  name: z.string().trim().min(2).max(100),
  systemName: z.string().trim().min(1).max(255),
  status: z.enum(["ONLINE", "OFFLINE", "ERROR"]).optional(),
  supportsColor: z.boolean().default(false),
  supportsDuplex: z.boolean().default(false),
  paperSizes: z.array(
    z.string().trim().min(1).max(20)
  ).min(1).max(20).default(["A4"]),
});

export const updatePrinterStatusSchema = z.object({
  status: z.enum(["ONLINE", "OFFLINE", "ERROR"]),
});
