import { Request, Response , NextFunction} from 'express';
import * as usersService from '../services/usersService.js';

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username, password } = req.body;

        const token = usersService.loginUser(username, password);
        if (!token) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        const name = await usersService.getNameByUsername(username);
        res.status(200).send({ token, username: username, name: name })
    } catch (error) {
        next(error);
    }    
}

export const signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, email, username, password } = req.body;

        const newUser = await usersService.signupUser({ name, email, username, password });
        if (!newUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        res.status(201).json(newUser);
    } catch (error) {
        next(error);
    }
}