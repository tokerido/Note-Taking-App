import React, { useState } from 'react';
import { Note } from '../types';

interface NotesListProps {
  notes: Note[];
  onEditNote: (id: string, content: string) => void;
  onDeleteNote: (id: string) => void;
}

const NotesList: React.FC<NotesListProps> = ({ notes, onEditNote, onDeleteNote }) => {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState<string>('');

  const handleEditClick = (note: Note) => {
    setEditingNoteId(note._id);
    setEditContent(note.content);
  };

  const handleSaveClick = (id: string) => {
    onEditNote(id, editContent);
    setEditingNoteId(null);
  };

  const handleCancelClick = () => {
    setEditingNoteId(null);
    setEditContent('');
  };

  return (
    <div className="notes-list">
      {notes.map((note) => (
        <div className="note" key={note._id} data-testid={note._id}>
          {editingNoteId === note._id ? (
            <>
              <textarea
                data-testid={`text_input-${note._id}`}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
              />
              <button
                data-testid={`text_input_save-${note._id}`}
                onClick={() => handleSaveClick(note._id)}
              >
                Save
              </button>
              <button
                data-testid={`text_input_cancel-${note._id}`}
                onClick={handleCancelClick}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <h2>{note.title}</h2>
              <p>{note.content}</p>
              <button
                data-testid={`edit-${note._id}`}
                onClick={() => handleEditClick(note)}
              >
                Edit
              </button>
              <button
                data-testid={`delete-${note._id}`}
                onClick={() => onDeleteNote(note._id)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default NotesList;