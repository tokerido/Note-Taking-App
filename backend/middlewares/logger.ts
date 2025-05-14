import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { Request, Response, NextFunction } from 'express';

// Create equivalent of __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const logger = (req: Request, res: Response, next: NextFunction) => {
  const log = `${new Date().toISOString()} - ${req.method} ${req.url} - Body: ${JSON.stringify(req.body)}\n`;
  const logFilePath = path.join(__dirname, '../../log.txt');
  try {
    fs.appendFileSync(logFilePath, log);
  } catch (error) {
    console.error('Failed to write to log file:', error);
  }
  next();
};
export default logger;