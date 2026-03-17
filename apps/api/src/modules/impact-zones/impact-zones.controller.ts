import type { Request, Response, NextFunction } from 'express';
import * as siteRepository from '../site/site.repository.js';
import * as historyRepository from '../history/history.repository.js';
import { computeImpactZones } from './impact-zones.service.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { ApiSuccessResponse } from '@carbonsite/types';
import type { ImpactZonesResponseDto } from './impact-zones.types.js';

function requireUser(req: Request): string {
  if (!req.user) throw AppError.unauthorized();
  return req.user.id;
}

export async function handleGetImpactZones(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = requireUser(req);
    const { id } = req.params as { id: string };

    const site = await siteRepository.findSiteById(id, userId);
    if (!site) throw AppError.notFound('Site', id);

    const latestCalc = await historyRepository.getLatestForSite(id);
    if (!latestCalc) {
      res.status(422).json({
        success: false,
        error: {
          code: 'CALCULATION_REQUIRED',
          message: 'This site has no calculation yet. Run a calculation before viewing impact zones.',
        },
      });
      return;
    }

    const result = computeImpactZones(site, latestCalc);

    const body: ApiSuccessResponse<ImpactZonesResponseDto> = {
      success: true,
      data: result,
    };
    res.json(body);
  } catch (err) {
    next(err);
  }
}
