import type { Request, Response, NextFunction } from 'express';
import type { ApiSuccessResponse } from '@carbonsite/types';
import * as siteService from './site.service.js';
import { AppError } from '../../shared/errors/AppError.js';

function requireUser(req: Request): string {
  if (!req.user) throw AppError.unauthorized();
  return req.user.id;
}

export async function handleCreateSite(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = requireUser(req);
    const result = await siteService.createSiteWithCalculation(
      req.body as Parameters<typeof siteService.createSiteWithCalculation>[0],
      userId,
    );
    const body: ApiSuccessResponse<typeof result> = { success: true, data: result };
    res.status(201).json(body);
  } catch (err) {
    next(err);
  }
}

export async function handleListSites(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = requireUser(req);
    const sites = await siteService.listSites(userId);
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
    const userId = requireUser(req);
    const { id } = req.params as { id: string };
    const result = await siteService.getSiteDetail(id, userId);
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
    const userId = requireUser(req);
    const { id } = req.params as { id: string };
    const result = await siteService.updateSiteAndRecalculate(
      id,
      req.body as Parameters<typeof siteService.updateSiteAndRecalculate>[1],
      userId,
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
    const userId = requireUser(req);
    const { id } = req.params as { id: string };
    await siteService.removeSite(id, userId);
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
    const userId = requireUser(req);
    const { id } = req.params as { id: string };
    const calculation = await siteService.recalculateSite(id, userId);
    const body: ApiSuccessResponse<typeof calculation> = { success: true, data: calculation };
    res.status(201).json(body);
  } catch (err) {
    next(err);
  }
}
