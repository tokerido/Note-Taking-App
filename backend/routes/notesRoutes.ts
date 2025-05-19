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

const router = express.Router();

router.get('/notes', getNotes);
router.get('/notes/:id', getNoteById);
router.post('/notes', createNote);
router.put('/notes/:id', updateNoteById);
router.delete('/notes/:id', deleteNoteById);
router.put('/notes/by-index/:i', updateNoteByIndex);
router.get('/notes/by-index/:i', getNoteByIndex);
router.delete('/notes/by-index/:i', deleteNoteByIndex);

export default router;