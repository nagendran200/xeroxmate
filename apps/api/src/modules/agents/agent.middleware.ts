
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { prisma } from "../../lib/prisma.js";
import { authenticateAgent } from "./agent.service.js";

export async function authenticateAgentRequest(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Agent token is required",
      });
      return;
    }

    const token = authorization.slice(7).trim();

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      res.status(401).json({
        success: false,
        message: "Invalid agent token",
      });
      return;
    }

    const agent = await authenticateAgent(token);

    if (!agent) {
      res.status(401).json({
        success: false,
        message: "Agent authentication failed",
      });
      return;
    }

    if (!(await isShopActive(agent.shopId))) {
      res.status(403).json({
        success: false,
        message: "Shop is inactive",
      });
      return;
    }

    res.locals.agent = agent;
    next();
  } catch (error) {
    next(error);
  }
}

async function isShopActive(shopId: string) {
  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { isActive: true },
  });

  return shop?.isActive === true;
}
