
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import * as agentService from "./agent.service.js";

export async function createAgent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await agentService.createAgent(
      req.body.shopId,
      req.body.name
    );

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Shop not found or inactive",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Print agent registered successfully",
      data: result.agent,
      credentials: {
        token: result.token,
        warning: "Store this token securely. It will not be shown again.",
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAgentsByShop(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const agents = await agentService.getAgentsByShop(
      req.params.shopId as string
    );

    res.json({
      success: true,
      data: agents,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAgentById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const agent = await agentService.getAgentById(
      req.params.id as string
    );

    if (!agent) {
      res.status(404).json({
        success: false,
        message: "Agent not found",
      });
      return;
    }

    res.json({
      success: true,
      data: agent,
    });
  } catch (error) {
    next(error);
  }
}

export async function heartbeat(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const agent = res.locals.agent;

    const updatedAgent =
      await agentService.updateAgentHeartbeat(agent.id);

    res.json({
      success: true,
      message: "Heartbeat received",
      data: {
        id: updatedAgent.id,
        status: updatedAgent.status,
        lastSeenAt: updatedAgent.lastSeenAt,
      },
    });
  } catch (error) {
    next(error);
  }
}
