import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const authenticator = (req: Request, res: Response, next: NextFunction) => {
  const auth = req.get('authorization');
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(auth.replace('Bearer ', ''), process.env.SECRET as string);
    } catch {
      return res.status(401).json({ error: 'token invalid' });
    }
  } else {
    return res.status(401).json({ error: 'token missing' });
  }
  next();
};

export default authenticator;