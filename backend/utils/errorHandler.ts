import { Request, Response, NextFunction } from 'express';

export interface CustomError extends Error {
  status?: number; // Optional HTTP status code
}

export const errorHandler = (err: CustomError, req: Request, res: Response, next: NextFunction) => {
  // Set default status code to 500 (Internal Server Error)
  const status = err.status || 500;

  // Send error response
  res.status(status).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }), // Include stack trace in development
  });
};