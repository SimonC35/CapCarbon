import type { Request, Response, NextFunction } from 'express';
import type { ApiSuccessResponse } from '@carbonsite/types';
import * as authService from './auth.service.js';
import { AppError } from '../../shared/errors/AppError.js';

export async function handleRegister(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await authService.register(
      req.body as Parameters<typeof authService.register>[0],
    );
    const body: ApiSuccessResponse<typeof result> = { success: true, data: result };
    res.status(201).json(body);
  } catch (err) {
    next(err);
  }
}

export async function handleLogin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await authService.login(
      req.body as Parameters<typeof authService.login>[0],
    );
    const body: ApiSuccessResponse<typeof result> = { success: true, data: result };
    res.json(body);
  } catch (err) {
    next(err);
  }
}

export async function handleGetMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(AppError.unauthorized());
      return;
    }
    const user = await authService.getMe(req.user.id);
    const body: ApiSuccessResponse<typeof user> = { success: true, data: user };
    res.json(body);
  } catch (err) {
    next(err);
  }
}
