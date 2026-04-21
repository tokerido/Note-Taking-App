import express from 'express';
import cors from 'cors';
import logger from './middlewares/logger.js';
import notesRoutes from './routes/notesRoutes.js';
import usersRoutes from './routes/usersRoutes.js';
import errorHandler from './utils/errorHandler.js';

const app = express();

app.use(cors({
  exposedHeaders: ['X-Total-Count']
}));
app.use(express.json());
app.use(logger);
app.use('/api', notesRoutes);
app.use('/api/users', usersRoutes);
app.get('/health', (req, res) => res.send('OK'));

// Global error handler
app.use(errorHandler);

export default app;