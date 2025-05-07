import mongoose, { Document, Schema} from "mongoose";

export interface NoteDocument extends Document {
    title: string;
    author: {
        name: string;
        email: string;
    } | null;
    content: string;
};

const noteSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: {
        type: {
            name: { type: String, required: true },
            email: { type: String, required: true }
        },
        required: false
    },
    content: { type: String, required: true },
});

export default mongoose.model('Note', noteSchema);