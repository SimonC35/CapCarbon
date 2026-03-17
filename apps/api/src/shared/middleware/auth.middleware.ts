import type { Request, Response, NextFunction } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}

// Augment Express global namespace so req.user is available everywhere
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface TokenPayload extends JwtPayload {
  sub: string;
  email: string;
  name: string;
}

function isTokenPayload(payload: JwtPayload | string): payload is TokenPayload {
  return (
    typeof payload === 'object' &&
    typeof payload['sub'] === 'string' &&
    typeof payload['email'] === 'string' &&
    typeof payload['name'] === 'string'
  );
}

/** Typed request shape after requireAuth middleware has run. */
export interface AuthRequest extends Request {
  user: AuthenticatedUser;
  /** Convenience alias — same as req.user.id */
  get userId(): string;
  /** Convenience alias — same as req.user.name */
  get userName(): string;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next(AppError.unauthorized('Missing or malformed Authorization header.'));
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (!isTokenPayload(payload)) {
      next(AppError.unauthorized('Invalid token payload.'));
      return;
    }
    req.user = { id: payload.sub, email: payload.email, name: payload.name };
    next();
  } catch {
    next(AppError.unauthorized('Token is invalid or expired.'));
  }
}
