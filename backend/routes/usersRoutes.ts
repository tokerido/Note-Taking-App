import express from 'express';

import { 
    signup, 
    login
} from '../controllers/userController.js';

const usersRouter = express.Router();

usersRouter.post('/create-user', signup);
usersRouter.post('/login', login);

export default usersRouter;