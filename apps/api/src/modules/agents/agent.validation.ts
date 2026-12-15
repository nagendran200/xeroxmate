
import { z } from "zod";

export const createAgentSchema = z.object({
  shopId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
});
