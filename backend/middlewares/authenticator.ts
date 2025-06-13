import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const authenticator = (req: Request, res: Response, next: NextFunction) => {
  const auth = req.get('authorization');
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(auth.replace('Bearer ', ''), process.env.SECRET as string);
      //added 13.06
      // Add user info to request for use in controllers
      (req as any).user = decoded;
    } catch (error) {
      // Pass JWT errors to error handler for consistent 401 responses
      return next({ name: 'JsonWebTokenError', message: 'token invalid' });
    }
  } else {
    return res.status(401).json({ error: 'token missing' });
  }
  next();
};

export default authenticator;