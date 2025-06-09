import User ,{UserData, UserInput} from '../models/user.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const saltRounds = 10;


export const signupUser = async (input: UserInput) => {
    try {
        // Validate required fields
        if (!input.name || !input.email || !input.username || !input.password) {
            throw new Error('All fields are required');
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(input.email)) {
            throw new Error('Invalid email format');
        }

        // Validate password strength (minimum 6 characters)
        if (input.password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }

        // Check if user already exists by username
        const existingUserByUsername = await User.findOne({ username: input.username });
        if (existingUserByUsername) {
            throw new Error('Username already exists');
        }

        // Check if user already exists by email
        const existingUserByEmail = await User.findOne({ email: input.email });
        if (existingUserByEmail) {
            throw new Error('Email already exists');
        }

        // Hash the password
        const passwordHash = await bcrypt.hash(input.password, saltRounds);
        const newUser = new User({
            name: input.name,
            email: input.email,
            username: input.username,
            passwordHash
        });

        return await newUser.save();
    } catch (error: any) {
        throw error;
    }
}

export const loginUser = async (username: string, password: string) => {
    const user = await User.findOne({ username });
    const passwordCorrect = user === null
        ? false
        : await bcrypt.compare(password, user.passwordHash);

    if (!(user && passwordCorrect)) {
        return null;
    }

    const userForToken = {
        username: user.username,
        id: user._id,
    };

    const token = jwt.sign(userForToken, process.env.SECRET as string);
    return {
        token,
        email: user.email, // Add email to the return object
        name: user.name
    };
}

export const getNameByUsername = async (username: string)  => {
    return await User.findOne({ username }, { name: 1, _id: 0 });
}