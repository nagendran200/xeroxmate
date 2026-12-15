
import type { Request, Response, NextFunction } from "express";
import * as shopService from "./shop.service.js";

export async function createShop(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const shop = await shopService.createShop(req.body);

    res.status(201).json({
      success: true,
      data: shop,
    });
  } catch (error) {
    next(error);
  }
}

export async function getShops(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const shops = await shopService.getShops();

    res.json({
      success: true,
      data: shops,
    });
  } catch (error) {
    next(error);
  }
}

export async function getShopById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const shop = await shopService.getShopById(String(req.params.id));

    if (!shop) {
      res.status(404).json({
        success: false,
        message: "Shop not found",
      });
      return;
    }

    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
}

export async function getShopBySlug(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const shop = await shopService.getShopBySlug(String(req.params.slug));

    if (!shop) {
      res.status(404).json({
        success: false,
        message: "Shop not found",
      });
      return;
    }

    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
}

export async function updateShop(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const shop = await shopService.updateShop(
      String(req.params.id),
      req.body
    );

    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
}

export async function updateShopStatus(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const shop = await shopService.updateShopStatus(
      String(req.params.id),
      req.body.isActive
    );

    res.json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
}
