import { Request, Response , NextFunction} from 'express';
import * as notesService from '../services/notesService';
import { CustomError } from '../utils/errorHandler';
import { count } from 'console';

export const createNote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.title || !req.body.content) {
      const error = new Error('Title and content are required') as CustomError;
      error.status = 400; // Bad Request
      throw error;
    }
    const newNote = await notesService.createNote(req.body);
    res.status(201).json(newNote);
  } catch (e) {
    next(e);
  }
};

export const getNotes = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const page = parseInt(req.query.page as string) || 1; // Default to page 1
        const perPage = parseInt(req.query.perPage as string) || 10; // Default to 10 items per page
        const {notes, count} = await notesService.getNotes(page, perPage);
        res.set('X-Total-Count', count.toString());
        res.status(200).json(notes);
    } catch (e) {
        next(e)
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
        const deletedNote = await notesService.deleteNoteById(req.params.id);
        if (deletedNote) {
            res.status(204);
        } else {
            res.status(404).json({ message: 'Note not found' });
        }
    } catch (e) {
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