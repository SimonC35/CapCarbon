export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'UNAUTHORIZED'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly statusCode: number;
  public readonly details?: Record<string, string[]> | undefined;

  constructor(
    code: AppErrorCode,
    message: string,
    statusCode: number,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }

  static notFound(resource: string, id: string): AppError {
    return new AppError('NOT_FOUND', `${resource} with id "${id}" not found.`, 404);
  }

  static validationError(message: string, details?: Record<string, string[]>): AppError {
    return new AppError('VALIDATION_ERROR', message, 400, details);
  }

  static unauthorized(message = 'Authentication required.'): AppError {
    return new AppError('UNAUTHORIZED', message, 401);
  }

  static internal(message = 'An unexpected error occurred.'): AppError {
    return new AppError('INTERNAL_ERROR', message, 500);
  }
}
