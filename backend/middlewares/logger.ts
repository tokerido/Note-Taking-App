import fs from 'fs';
import path from 'path';
import { Request, Response, NextFunction } from 'express';

const logger = (req: Request, res: Response, next: NextFunction) => {
  const log = `${new Date().toISOString()} - ${req.method} ${req.url} - Body: ${JSON.stringify(req.body)}\n`;
  
  // Use process.cwd() instead of import.meta.url
  const logFilePath = path.join(process.cwd(), 'log.txt');
  
  try {
    fs.appendFileSync(logFilePath, log);
  } catch (error) {
    console.error('Failed to write to log file:', error);
  }
  next();
};

export default logger;