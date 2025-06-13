import User ,{UserData, UserInput} from '../models/user.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const saltRounds = 10;


export const signupUser = async (input: UserInput) => {
    // Check if user already exists
    const existingUser = await User.findOne({ username: input.username });
    if (existingUser) {
        return null;
    }
    // Check if user already exists
    const existingUser = await User.findOne({ username: input.username });
    if (existingUser) {
        return null;
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(input.password, saltRounds);
    const newUser = new User({
        name: input.name,
        email: input.email,
        username: input.username,
        passwordHash
    });
    // Hash the password
    const passwordHash = await bcrypt.hash(input.password, saltRounds);
    const newUser = new User({
        name: input.name,
        email: input.email,
        username: input.username,
        passwordHash
    });

    const savedUser = await newUser.save();
    
    // Return user without passwordHash for security
    return {
        _id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        username: savedUser.username
    };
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
        email: user.email,
        name: user.name
    };
}

export const getNameByUsername = async (username: string)  => {
    return await User.findOne({ username }, { name: 1, _id: 0 });
}