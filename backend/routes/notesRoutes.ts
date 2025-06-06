import express from 'express';
import {
  getNotes,
  getNoteById,
  createNote,
  updateNoteById,
  deleteNoteById,
  deleteNoteByIndex,
  updateNoteByIndex,
  getNoteByIndex
} from '../controllers/notesController.js';

const notesRouter = express.Router();

notesRouter.get('/notes', getNotes);
notesRouter.get('/notes/:id', getNoteById);
notesRouter.post('/notes', createNote);
notesRouter.put('/notes/:id', updateNoteById);
notesRouter.delete('/notes/:id', deleteNoteById);
notesRouter.put('/notes/by-index/:i', updateNoteByIndex);
notesRouter.get('/notes/by-index/:i', getNoteByIndex);
notesRouter.delete('/notes/by-index/:i', deleteNoteByIndex);

export default notesRouter;