import express from 'express';
import  authenticator from '../middlewares/authenticator.js';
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

// Keep GET routes public
notesRouter.get('/notes', getNotes);
notesRouter.get('/notes/:id', getNoteById);
notesRouter.get('/notes/by-index/:i', getNoteByIndex);

// Add authenticator to modification routes
notesRouter.post('/notes', authenticator, createNote);
notesRouter.put('/notes/:id', authenticator, updateNoteById);
notesRouter.delete('/notes/:id', authenticator, deleteNoteById);
notesRouter.put('/notes/by-index/:i', authenticator, updateNoteByIndex);
notesRouter.delete('/notes/by-index/:i', authenticator, deleteNoteByIndex);

export default notesRouter;