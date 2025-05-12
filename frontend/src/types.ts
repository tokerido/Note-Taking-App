import { NoteInput } from "../../backend/models/Note.ts";

export interface Note extends NoteInput {
  _id: string; // This corresponds to the MongoDB ObjectId
}

export interface NotesListProps {
  notes: Note[];
  onEditNote: (
    id: string,
    updatedNote: Note
  ) => void;
  onDeleteNote: (id: string) => void;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}