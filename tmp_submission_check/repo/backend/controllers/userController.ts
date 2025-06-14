import { Request, Response , NextFunction} from 'express';
import * as usersService from '../services/usersService.js';

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        const userInfo = await usersService.loginUser(username, password);
        if (!userInfo) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        res.status(200).json({ 
            token: userInfo.token,
            username: username,
            name: userInfo.name,
            email: userInfo.email
        });
    } catch (error) {
        next(error);
    }    
}

export const signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, email, username, password } = req.body;

        // Validate required fields as per README
        if (!name || !email || !username || !password) {
            return res.status(400).json({ error: 'All fields (name, email, username, password) are required' });
        }

        const newUser = await usersService.signupUser({ name, email, username, password });
        if (!newUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        res.status(201).json(newUser);
    } catch (error) {
        next(error);
    }
}