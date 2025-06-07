import express from 'express';
import { signup, login } from '../controllers/userController.js';

const usersRouter = express.Router();

// These should be public routes
usersRouter.post('/create-user', signup);  // Changed from /users/create-user
usersRouter.post('/login', login);         // Changed from /users/login

export default usersRouter;