import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorResponse } from '@carbonsite/types';
import { AppError } from './AppError.js';
import { env } from '../config/env.js';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Zod validation errors — convert to AppError shape
  if (err instanceof ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const field = issue.path.join('.');
      if (!details[field]) details[field] = [];
      details[field]?.push(issue.message);
    }

    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed.',
        details,
      },
    };
    res.status(400).json(body);
    return;
  }

  // Known domain errors
  if (err instanceof AppError) {
    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  // Unknown errors — log and return a safe 500
  console.error('[errorHandler] Unhandled error:', err);

  const body: ApiErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message:
        env.nodeEnv === 'development' && err instanceof Error
          ? err.message
          : 'An unexpected error occurred.',
    },
  };
  res.status(500).json(body);
}
