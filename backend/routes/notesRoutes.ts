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
router.delete('/notes/index/:index', deleteNoteByIndex);
router.put('/notes/index/:index', updateNoteByIndex);
router.get('/notes/index/:index', getNoteByIndex);

export default router;