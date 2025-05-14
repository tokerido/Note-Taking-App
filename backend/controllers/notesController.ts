import { Request, Response , NextFunction} from 'express';
import * as notesService from '../services/notesService.js';
import { CustomError } from '../utils/errorHandler.js';
import { count } from 'console';
import Note from "../models/Note";

export const createNote = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { title, content, author } = req.body;

        // Validate input
        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required" });
        }

        // Validate author structure
        if (author && (!author.name || !author.email)) {
            return res.status(400).json({ message: "Author must have a name and email" });
        }

        // Create the note
        const newNote = await notesService.createNote({ title, content, author });
        res.status(201).json(newNote);
    } catch (error) {
        next(error);
    }
};

export const getNotes = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query._page as string) || 1;
      const perPage = parseInt(req.query._per_page as string) || 10;
  
      const { notes, count } = await notesService.getNotes(page, perPage);
      console.log('count:', count); // Added console.log
      res.setHeader('X-Total-Count', count.toString());
      res.setHeader('Access-Control-Expose-Headers', 'X-Total-Count'); // Add this line
      res.status(200).json(notes);
    } catch (error) {
      next(error);
    }
  };

export const getNoteById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const note = await notesService.getNoteById(req.params.id);
        if (note) {
            res.status(200).json(note);
        } else {
            res.status(404).json({ message: 'Note not found' });
        }
    } catch (e) {
        next(e);
    }
};

export const getNoteByIndex = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const note = await notesService.getNoteByIndex(parseInt(req.params.index));
        if (note) {
            res.status(200).json(note);
        } else {
            res.status(404).json({ message: 'Note not found' });
        }
    } catch (e) {
        next(e);
    }
};

export const updateNoteById = async (req: Request, res: Response, next: NextFunction) => {
    // TODO: Implement request validation and handling (error 400)
    try {
        if (!req.body.title && !req.body.content && !req.body.author) {
        const error = new Error('At least one field (title, content, author) is required') as CustomError;
        error.status = 400;
        throw error;
        }
        const updatedNote = await notesService.updateNoteById(req.params.id, req.body);
        res.status(200).json(updatedNote);
    } catch (e) {
        next(e);
    }
};

export const updateNoteByIndex = async (req: Request, res: Response, next: NextFunction) => {
    // TODO: Implement request validation and handling (error 400)
    try {
        if (!req.body.title && !req.body.content && !req.body.author) {
        const error = new Error('At least one field (title, content, author) is required') as CustomError;
        error.status = 400;
        throw error;
        }
        const updatedNote = await notesService.updateNoteByIndex(parseInt(req.params.index), req.body);
        res.status(200).json(updatedNote);
    } catch (e) {
        next(e);
    }
};

export const deleteNoteById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      console.log('Deleting note with ID:', id); // Added debug log
      const deletedNote = await notesService.deleteNoteById(req.params.id);
      if (deletedNote) {
        console.log('Note deleted successfully:', id); // Added debug log
        res.status(204).send();
      } else {
        console.log('Note not found:', id); // Added debug log
        res.status(404).json({ message: 'Note not found' });
      }
    } catch (e) {
      console.error('Error deleting note:', e); // Added debug log
      next(e);
    }
  };

export const deleteNoteByIndex = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const deletedNote = await notesService.deleteNoteByIndex(parseInt(req.params.index));
        if (deletedNote) {
            res.status(204);
        } else {
            res.status(404).json({ message: 'Note not found' });
        }
    } catch (e) {
        next(e);
    }
};