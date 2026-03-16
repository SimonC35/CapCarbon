import type { Request, Response, NextFunction } from 'express';
import type { ApiSuccessResponse } from '@carbonsite/types';
import * as siteService from './site.service.js';

export async function handleCreateSite(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await siteService.createSiteWithCalculation(req.body as Parameters<typeof siteService.createSiteWithCalculation>[0]);
    const body: ApiSuccessResponse<typeof result> = { success: true, data: result };
    res.status(201).json(body);
  } catch (err) {
    next(err);
  }
}

export async function handleListSites(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sites = await siteService.listSites();
    const body: ApiSuccessResponse<typeof sites> = { success: true, data: sites };
    res.json(body);
  } catch (err) {
    next(err);
  }
}

export async function handleGetSite(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const result = await siteService.getSiteDetail(id);
    const body: ApiSuccessResponse<typeof result> = { success: true, data: result };
    res.json(body);
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateSite(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const result = await siteService.updateSiteAndRecalculate(
      id,
      req.body as Parameters<typeof siteService.updateSiteAndRecalculate>[1],
    );
    const body: ApiSuccessResponse<typeof result> = { success: true, data: result };
    res.json(body);
  } catch (err) {
    next(err);
  }
}

export async function handleDeleteSite(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    await siteService.removeSite(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function handleRecalculate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const calculation = await siteService.recalculateSite(id);
    const body: ApiSuccessResponse<typeof calculation> = { success: true, data: calculation };
    res.status(201).json(body);
  } catch (err) {
    next(err);
  }
}
