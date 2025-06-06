import mongoose, { Schema, Document } from 'mongoose';

const UserSchema: Schema = new Schema(
    {
        name: {type: String, required: true},
        email: {type: String, required: true},
        username: {type: String, required: true, unique: true},
        passwordHash: {type: String, required: true},
    }
)

export interface UserInput {
    name: string;
    email: string;
    username: string;
    password: string;
}

export interface UserData {
    name: string;
    email: string;
    username: string;
    passwordHash: string;
}



export default mongoose.model<UserData>('User', UserSchema);