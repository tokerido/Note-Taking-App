import express from 'express';
import cors from 'cors';
//import logger from './middlewares/logger';
import notesRoutes from './routes/notesRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());
//app.use(logger);
app.use('/api', notesRoutes);

export default app;