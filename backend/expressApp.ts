import express from 'express';
import cors from 'cors';
import logger from './middlewares/logger.js';
import notesRoutes from './routes/notesRoutes.js';

const app = express();

app.use(cors({
  exposedHeaders: ['X-Total-Count']
}));
app.use(express.json());
app.use(logger);
app.use('/api', notesRoutes);
app.get('/health', (req, res) => res.send('OK'));

export default app;