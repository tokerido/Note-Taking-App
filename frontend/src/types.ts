export interface Note {
  _id: string;
  title: string;
  content: string;
  author: {
    name: string;
    email: string;
  };
}

export interface NotesListProps {
  notes: Note[];
  onEditNote: (
    id: string,
    updatedNote: { title: string; author: { name: string; email: string }; content: string }
  ) => void;
  onDeleteNote: (id: string) => void;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}