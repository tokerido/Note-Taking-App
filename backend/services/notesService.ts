import Note, { NoteInput, NoteDocument } from "../models/Note.js";

// Create a new note
export const createNote = async (noteData: NoteInput) => {
    const newNote = new Note(noteData as NoteInput);
    return await newNote.save();
};

// Get a page of notes
export const getNotes = async (page: number, perPage: number) => {
    const notes = await Note.find()
      .sort({ _id: -1 }) // Newest first
      .skip((page - 1) * perPage)
      .limit(perPage);
    const count = await Note.countDocuments();
    console.log('count:', count); // Added console.log
    return { notes, count };
  };

// Get a note by ID
export const getNoteById = async (id: string) => {
    return await Note.findById(id);
};

// Get a note by index
export const getNoteByIndex = async (index: number) => {
    const notes = await Note.collection.find().sort({ _id: -1 }).skip(index).limit(1).toArray();
    return notes[0] ? notes[0] : null;
};

// Update a note by ID
export const updateNoteById = async (id: string, noteData: Partial<NoteDocument>) => {
    return await Note.findByIdAndUpdate(id, noteData, { new: true });
};

// Update a note by index
export const updateNoteByIndex = async (index: number, noteData: Partial<NoteDocument>) => {
    const note = await getNoteByIndex(index);
    return note ? await Note.findByIdAndUpdate(note._id, noteData, { new: true }) : null;
};

// Delete a note by ID
export const deleteNoteById = async (id: string) => {
    return await Note.findByIdAndDelete(id);
};

// Delete a note by index
export const deleteNoteByIndex = async (index: number) => {
    const note = await getNoteByIndex(index);
    return note ? await Note.findByIdAndDelete(note._id) : null;
};