import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import logger from './middlewares/logger.js';
import authenticator from './middlewares/authenticator.js';
import notesRoutes from './routes/notesRoutes.js';
import usersRoutes from './routes/usersRoutes.js';

const app = express();

app.use(cors({
  exposedHeaders: ['X-Total-Count']
}));
app.use(express.json());
app.use(logger);
// app.use(authenticator);
app.use('/api', notesRoutes);
app.use('/api/users', usersRoutes);
app.get('/health', (req, res) => res.send('OK'));

// Add global error handler as per README requirements
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  
  // 401: Unauthorized - user unknown or incorrect credentials (README requirement)
  if (err.name === 'UnauthorizedError' || err.status === 401) {
    return res.status(401).json({ error: 'Unauthorized: user unknown or incorrect credentials' });
  }
  
  // JWT token errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'token invalid' });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'token expired' });
  }
  
  // MongoDB validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  
  // MongoDB cast errors (invalid ObjectId)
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
});

export default app;