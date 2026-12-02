

import type { ErrorRequestHandler } from 'express';
import AppError from '../utils/AppError';


const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.status : 'error';
  const errors = err.message || 'Something went wrong!';

  res.status(statusCode).json({
    success: false,
    message,
    errors
    /* ...(process.env.NODE_ENV === 'development' && { stack: err.stack }), */
  });
};

export default globalErrorHandler;