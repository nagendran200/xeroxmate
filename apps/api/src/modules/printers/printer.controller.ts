
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import * as printerService from "./printer.service.js";

export async function registerPrinter(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const printer = await printerService.registerPrinter(
      res.locals.agent,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Printer registered successfully",
      data: printer,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAgentPrinters(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const printers = await printerService.getAgentPrinters(
      res.locals.agent.id
    );

    res.json({
      success: true,
      data: printers,
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePrinterStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const printer = await printerService.updatePrinterStatus(
      req.params.id as string,
      res.locals.agent.id,
      req.body.status
    );

    if (!printer) {
      res.status(404).json({
        success: false,
        message: "Printer not found for this agent",
      });
      return;
    }

    res.json({
      success: true,
      message: "Printer status updated successfully",
      data: printer,
    });
  } catch (error) {
    next(error);
  }
}
