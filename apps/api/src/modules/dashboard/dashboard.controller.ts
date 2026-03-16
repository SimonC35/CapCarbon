import type { Request, Response, NextFunction } from 'express';
import type { ApiSuccessResponse } from '@carbonsite/types';
import * as dashboardService from './dashboard.service.js';
import { AppError } from '../../shared/errors/AppError.js';

export async function handleGetSummary(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(AppError.unauthorized());
      return;
    }
    const summary = await dashboardService.getDashboardSummary(req.user.id);
    const body: ApiSuccessResponse<typeof summary> = { success: true, data: summary };
    res.json(body);
  } catch (err) {
    next(err);
  }
}
