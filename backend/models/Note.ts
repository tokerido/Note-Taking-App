import mongoose, { Schema, Document } from 'mongoose';

export interface Author {
  name: string;
  email: string;
}

export interface NoteInput {
  title: string;
  content: string;
  author: Author;
}

export interface NoteDocument extends NoteInput, Document {
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: {
      name: { type: String, required: true },
      email: { type: String, required: true },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<NoteDocument>('Note', NoteSchema);