
import { z } from "zod";

export const uploadFileQuerySchema = z.object({
  orderId: z.string().uuid().optional(),
});
