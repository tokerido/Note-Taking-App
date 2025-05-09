import React, { useState } from 'react';
import { Note, NotesListProps } from '../types';

const NotesList: React.FC<NotesListProps> = ({ notes, onEditNote, onDeleteNote }) => {
  return (
    <div className="notes-list">
      {notes.map((note) => (
        <NoteItem key={note._id} note={note} onEditNote={onEditNote} onDeleteNote={onDeleteNote} />
      ))}
    </div>
  );
};

interface NoteItemProps {
  note: Note;
  onEditNote: (
    id: string,
    updatedNote: { title: string; author: { name: string; email: string }; content: string }
  ) => void;
  onDeleteNote: (id: string) => void;
}

const NoteItem: React.FC<NoteItemProps> = ({ note, onEditNote, onDeleteNote }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(note.title);
  const [editedAuthorName, setEditedAuthorName] = useState(note.author.name);
  const [editedAuthorEmail, setEditedAuthorEmail] = useState(note.author.email);
  const [editedContent, setEditedContent] = useState(note.content);

  const handleSave = () => {
    onEditNote(note._id, {
      title: editedTitle,
      author: { name: editedAuthorName, email: editedAuthorEmail },
      content: editedContent,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedTitle(note.title);
    setEditedAuthorName(note.author.name);
    setEditedAuthorEmail(note.author.email);
    setEditedContent(note.content);
    setIsEditing(false);
  };

  return (
    <div className="note" data-testid={note._id}>
      {isEditing ? (
        <div className="edit-form">
          <div className="form-group">
            <label htmlFor={`title-${note._id}`}>Title:</label>
            <input
              type="text"
              id={`title-${note._id}`}
              data-testid={`text_input_title-${note._id}`}
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor={`author-name-${note._id}`}>Author Name:</label>
            <input
              type="text"
              id={`author-name-${note._id}`}
              data-testid={`text_input_author_name-${note._id}`}
              value={editedAuthorName}
              onChange={(e) => setEditedAuthorName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor={`author-email-${note._id}`}>Author Email:</label>
            <input
              type="email"
              id={`author-email-${note._id}`}
              data-testid={`text_input_author_email-${note._id}`}
              value={editedAuthorEmail}
              onChange={(e) => setEditedAuthorEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor={`content-${note._id}`}>Content:</label>
            <textarea
              id={`content-${note._id}`}
              data-testid={`text_input-${note._id}`}
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
            />
          </div>
          <div className="form-actions">
            <button data-testid={`text_input_save-${note._id}`} onClick={handleSave}>
              Save
            </button>
            <button data-testid={`text_input_cancel-${note._id}`} onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <h2>{note.title}</h2>
          <small>
            By {note.author.name} ({note.author.email})
          </small>
          <p>{note.content}</p>
          <button data-testid={`delete-${note._id}`} onClick={() => onDeleteNote(note._id)}>
            Delete
          </button>
          <button data-testid={`edit-${note._id}`} onClick={() => setIsEditing(true)}>
            Edit
          </button>
        </>
      )}
    </div>
  );
};

export default NotesList;