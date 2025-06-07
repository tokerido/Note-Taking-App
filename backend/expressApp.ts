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

// Add global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  
  if (err.status === 404) {
    return res.status(404).json({ error: 'Resource not found' });
  }

  res.status(500).json({ error: 'Internal Server Error' });
});

export default app;