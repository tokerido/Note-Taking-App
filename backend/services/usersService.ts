import User ,{UserData, UserInput} from '../models/user.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const saltRounds = 10;


export const signupUser = async (input: UserInput) => {
    // Check if user already exists
    if (await User.findOne({ username: input.username })) {
        throw null; // User already exists
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(input.password, saltRounds)
    const newUser = new User ({
        name: input.name,
        email: input.email,
        username: input.username,
        passwordHash
    } as );

    return await newUser.save()
}

export const loginUser = async (username: string, password: string) => {
    const user = await User.findOne({ username })
    const passwordCorrect = user === null
        ? false
        : await bcrypt.compare(password, user.passwordHash)

    if (!(user && passwordCorrect)) {
        return null; // Invalid username or password
    }

    const userForToken = {
        username: user.username,
        id: user._id,
    }

    const token = jwt.sign(userForToken, process.env.SECRET as string);
    return token;
}

export const getNameByUsername = async (username: string)  => {
    return await User.findOne({ username }, { name: 1, _id: 0 });
}