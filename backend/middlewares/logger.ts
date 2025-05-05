import fs from 'fs';
import { Request, Response, NextFunction } from 'express';

const logger = (req: Request, res: Response, next: NextFunction) => {
  const log = `${new Date().toISOString()} - ${req.method} ${req.url} - Body: ${JSON.stringify(req.body)}\n`;
  fs.appendFileSync('backend/log.txt', log);
  next();
};

export default logger;