import { NextResponse } from 'next/server';

export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  DATABASE_ERROR = 'DATABASE_ERROR',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
}

export interface ApiError {
  code: ErrorCode;
  message: string;
  details?: string[];
  statusCode: number;
}

export class AppError extends Error {
  public code: ErrorCode;
  public statusCode: number;
  public details?: string[];

  constructor(code: ErrorCode, message: string, statusCode: number, details?: string[]) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'AppError';
  }
}

export const createError = {
  validation: (message: string, details?: string[]): AppError =>
    new AppError(ErrorCode.VALIDATION_ERROR, message, 400, details),

  authentication: (message: string = 'Authentication required'): AppError =>
    new AppError(ErrorCode.AUTHENTICATION_ERROR, message, 401),

  authorization: (message: string = 'Access denied'): AppError =>
    new AppError(ErrorCode.AUTHORIZATION_ERROR, message, 403),

  notFound: (resource: string = 'Resource'): AppError =>
    new AppError(ErrorCode.NOT_FOUND, `${resource} not found`, 404),

  rateLimit: (message: string = 'Rate limit exceeded'): AppError =>
    new AppError(ErrorCode.RATE_LIMIT_EXCEEDED, message, 429),

  database: (message: string = 'Database operation failed'): AppError =>
    new AppError(ErrorCode.DATABASE_ERROR, message, 500),

  internal: (message: string = 'Internal server error'): AppError =>
    new AppError(ErrorCode.INTERNAL_SERVER_ERROR, message, 500),
};

export function handleApiError(error: unknown): NextResponse {
  console.error('API Error:', error);

  if (error instanceof AppError) {
    return NextResponse.json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details && { details: error.details }),
      },
    }, { status: error.statusCode });
  }

  // MongoDB/Mongoose errors
  if (error && typeof error === 'object' && 'name' in error) {
    const mongoError = error as { name: string; code?: number; message: string };
    
    if (mongoError.name === 'ValidationError') {
      return NextResponse.json({
        success: false,
        error: {
          code: ErrorCode.VALIDATION_ERROR,
          message: 'Validation failed',
          details: [mongoError.message],
        },
      }, { status: 400 });
    }

    if (mongoError.name === 'CastError') {
      return NextResponse.json({
        success: false,
        error: {
          code: ErrorCode.VALIDATION_ERROR,
          message: 'Invalid ID format',
        },
      }, { status: 400 });
    }

    if (mongoError.code === 11000) {
      return NextResponse.json({
        success: false,
        error: {
          code: ErrorCode.VALIDATION_ERROR,
          message: 'Duplicate value found',
        },
      }, { status: 400 });
    }
  }

  // Generic error fallback
  return NextResponse.json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'An unexpected error occurred',
    },
  }, { status: 500 });
}

export function asyncHandler(
  handler: (...args: any[]) => Promise<NextResponse>
) {
  return async (...args: any[]): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
}