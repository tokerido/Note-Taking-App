import { Request, Response, NextFunction } from 'express';

export interface CustomError extends Error {
  status?: number; // Optional HTTP status code
  code?: Number; // Optional error code
}

export const errorHandler = (err: CustomError, req: Request, res: Response, next: NextFunction) => {
  console.error(err);

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ error: 'Unauthorized: user unknown or incorrect credentials' });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'token invalid' });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'token expired' });
  }
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }
  
  // MongoDB duplicate key errors
  if (err.code === 11000) {
    return res.status(400).json({ error: 'Username already exists' });
  }
  
  // 404 errors
  if (err.status === 404) {
    return res.status(404).json({ error: 'Resource not found' });
  }

  // Default server error
  res.status(500).json({ error: 'Internal Server Error' });
};

export default errorHandler;