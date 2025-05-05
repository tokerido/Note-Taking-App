import { get } from 'mongoose';
import Note, { NoteDocument } from '../models/Note';

export const createNote = async (noteData: NoteDocument) => {
    return await Note.create(noteData);
};

// Get a page of notes
export const getNotes = async (page: number, perPage: number) => {
    const notes = await Note.find()
        .sort({ _id: -1 }) // Newest first
        .skip((page - 1) * perPage)
        .limit(perPage);
    const count = await Note.countDocuments();
    return { notes, count };
};

export const getNoteById = async (id: string) => {
    return await Note.findById(id);
};

export const getNoteByIndex = async (index: number) => {
    const note = await Note.collection.find().sort({ _id: -1 }).skip(index).limit(1);
    return note[0] ? note[0] : null;
};

export const updateNoteById = async (id: string, noteData: Partial<NoteDocument>) => {
    return await Note.findByIdAndUpdate(id, noteData, { new: true });
};

export const updateNoteByIndex = async (index: number, noteData: Partial<NoteDocument>) => {
    const note = await getNoteByIndex(index);
    return note ? await Note.findByIdAndUpdate(note._id, noteData, {new: true}) : null;
};

export const deleteNoteById = async (id: string) => {
    return await Note.findByIdAndDelete(id);
};

export const deleteNoteByIndex = async (index: number) => {
    const note = await getNoteByIndex(index);
    return note ? await Note.findByIdAndDelete(note._id) : null;
};