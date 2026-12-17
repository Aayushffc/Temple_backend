import { Prisma } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';

import AppError from '../utils/AppError.util.js';

const globalErrorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'fail',
      statusCode: err.statusCode,
      message: err.message,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        status: 'fail',
        statusCode: 409,
        message: 'A record with these details already exists',
      });
    }

    if (err.code === 'P2025') {
      return res.status(404).json({
        status: 'fail',
        statusCode: 404,
        message: 'Record not found',
      });
    }

    if (err.code === 'P2003') {
      return res.status(400).json({
        status: 'fail',
        statusCode: 400,
        message: 'Referenced record does not exist',
      });
    }
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      status: 'fail',
      statusCode: 400,
      message: 'Invalid JSON in request body',
    });
  }

  console.error('[ERROR]', err);

  return res.status(500).json({
    status: 'error',
    statusCode: 500,
    message: 'Something went wrong',
  });
};

export default globalErrorHandler;
