import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: mongoose.Schema.Types.ObjectId;
        username: string;
      };
    }
  }
}

const authenticator = (req: Request, res: Response, next: NextFunction) => {
  const auth = req.get('authorization');
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(auth.replace('Bearer ', ''), process.env.SECRET as string) as any;
      req.user = {
        id: decoded.id,
        username: decoded.username
      };
    } catch {
      return res.status(401).json({ error: 'token invalid' });
    }
  } else {
    return res.status(401).json({ error: 'token missing' });
  }
  next();
};

export default authenticator;