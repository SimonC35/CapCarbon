import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { compareSites } from './comparison.service.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { ApiSuccessResponse } from '@carbonsite/types';
import type { ComparisonResponseDto } from './comparison.types.js';

const comparisonRequestSchema = z.object({
  siteIds: z
    .array(z.string().min(1))
    .min(2, 'At least 2 site IDs required')
    .max(10, 'Maximum 10 sites'),
});

function requireUser(req: Request): string {
  if (!req.user) throw AppError.unauthorized();
  return req.user.id;
}

export async function handleCompareSites(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = comparisonRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.errors.map((e) => e.message).join(', '),
        },
      });
      return;
    }

    const userId = requireUser(req);
    const result = await compareSites(parsed.data.siteIds, userId);

    const body: ApiSuccessResponse<ComparisonResponseDto> = {
      success: true,
      data: result,
    };
    res.json(body);
  } catch (err) {
    next(err);
  }
}
