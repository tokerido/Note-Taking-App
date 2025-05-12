import mongoose, { Schema, Document } from 'mongoose';

export interface Author {
  name: string;
  email: string;
}

export interface NoteInput {
  title: string;
  author: Author | null;
  content: string;
}

export interface NoteDocument extends NoteInput, Document {
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    author: {
      type: {
        name: { type: String, required: true },
        email: { type: String, required: true }
      },
      required: false,
      default: null
    },
    content: { type: String, required: true }
  }
);

export default mongoose.model<NoteDocument>('Note', NoteSchema);