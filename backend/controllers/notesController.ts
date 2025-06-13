import { Request, Response , NextFunction} from 'express';
import * as notesService from '../services/notesService.js';
import user from '../models/user.js';
import { NoteDocument, NoteInput } from '../models/note.js';

const isValidNote = (req: Request) => {
    const { title, content, author } = req.body;
    if (!title || !content) {
        return false;
    }
    if (author && (!author.name || !author.email)) {
        return false;
    }
    return true;
}

export const createNote = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { title, content, author } = req.body;

        const userId = req.user?.id;

        // Validate input
        if (!title || !content) {
            return res.status(400).json({ error: "Title and content are required" });
        }

        // Validate author structure
        if (author && (!author.name || !author.email)) {
            return res.status(400).json({ message: "Author must have a name and email" });
        }

        // Validate user authentication
        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Create the note
        const noteData: NoteInput = {
            title: title,
            author: author,
            content: content,
            user: userId
        };
        const newNote = await notesService.createNote(noteData);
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
      res.setHeader('X-Total-Count', count.toString());
      res.setHeader('Access-Control-Expose-Headers', 'X-Total-Count'); 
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
            res.status(404).json({ error: 'Note not found' });
        }
    } catch (e) {
        next(e);
    }
};

export const getNoteByIndex = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const note = await notesService.getNoteByIndex(parseInt(req.params.i));
        if (note) {
            res.status(200).json(note);
        } else {
            res.status(404).json({ error: 'Note not found' });
        }
    } catch (e) {
        next(e);
    }
};

export const updateNoteById = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const { title, content, author } = req.body;
        const userId = req.user?.id;

        // Validate input
        if (!title || !content) {
            return res.status(400).json({ error: "Title and content are required" });
        }

        // Validate author structure
        if (author && (!author.name || !author.email)) {
            return res.status(400).json({ message: "Author must have a name and email" });
        }

        // Validate user authentication
        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        // Update the note
        const noteData: NoteInput = {
            title,
            content,
            author,
            user: userId
        };
        const updatedNote = await notesService.updateNoteById(req.params.id, noteData);
        res.status(200).json(updatedNote);
    } catch (e) {
        next(e);
    }
};

export const updateNoteByIndex = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { title, content, author } = req.body;

        const userId = req.user?.id;

        // Validate input
        if (!title || !content) {
            return res.status(400).json({ error: "Title and content are required" });
        }

        // Validate author structure
        if (author && (!author.name || !author.email)) {
            return res.status(400).json({ message: "Author must have a name and email" });
        }

        // Validate user authentication
        if (!userId) {
            return res.status(401).json({ error: 'User not authenticated' });
        }
        
        // Update the note
        const noteData: NoteInput = {
            title: title,
            author: author,
            content: content,
            user: userId
        };
        const updatedNote = await notesService.updateNoteByIndex(parseInt(req.params.i), noteData);
        res.status(200).json(updatedNote);
    } catch (e) {
        next(e);
    }
};

export const deleteNoteById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const deletedNote = await notesService.deleteNoteById(req.params.id);
        if (deletedNote) {
            res.status(204).send();
        } else {
            res.status(404).json({ message: 'Note not found' });
        }
    } catch (e) {
      console.error('Error deleting note:', e); // Added debug log
      next(e);
    }
  };

export const deleteNoteByIndex = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const deletedNote = await notesService.deleteNoteByIndex(parseInt(req.params.i));
        if (deletedNote) {
            res.status(204).send();
        } else {
            res.status(404).json({ error: 'Note not found' });
        }
    } catch (e) {
        next(e);
    }
};