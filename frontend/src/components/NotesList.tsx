import React, { useState } from 'react';
import { Note, NotesListProps } from '../types';
import { useNotes } from '../contexts/NotesContext';
import { sanitizeHTML } from './sanitizeHtml';

const NotesList: React.FC<NotesListProps> = ({ notes, onEditNote, onDeleteNote, sanitizerStatus}) => {
 
  return (
    <div className="notes-list">
      {notes.map((note) => (
        <NoteItem 
        key={note._id}
        note={note}
        onEditNote={onEditNote}
        onDeleteNote={onDeleteNote}
        sanitizerOn={sanitizerStatus}
        />
      ))}
    </div>
  );
};

interface NoteItemProps {
  note: Note;
  onEditNote: (
    id: string,
    updatedNote: Note
  ) => void;
  onDeleteNote: (id: string) => void;
  sanitizerOn: boolean;
}

const NoteItem: React.FC<NoteItemProps> = ({ note, onEditNote, onDeleteNote , sanitizerOn}) => {
  const { state } = useNotes();
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(note.title);
  const [editedAuthorName, setEditedAuthorName] = note.author ? useState(note.author.name) : useState('');
  const [editedContent, setEditedContent] = useState(note.content);

  const canEdit = state.user?.token && note.author?.email && state.user?.email === note.author.email;
  const sanitizeContent = sanitizerOn ? sanitizeHTML(note.content) : note.content;

 const handleSave = () => {
    const updatedNote: Note = {
      ...note,
      title: editedTitle,
      author: {
        name: editedAuthorName,
        email: note.author?.email || '', // Keeps original email
      },
      content: editedContent,
    };

    onEditNote(note._id, updatedNote);
    setIsEditing(false);
  };

  const handleCancel = () => {
  setEditedTitle(note.title);
  note.author ? setEditedAuthorName(note.author.name) : setEditedAuthorName('');
  setEditedContent(note.content);
  setIsEditing(false);
};

const isSaveButtonDisabled = () => {
  if (!editedTitle.trim() || !editedContent.trim()) {
    return true;
  }
  return false;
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
              value={note.author?.email || ''}
              disabled={true} // Makes email read-only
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
            <button data-testid={`text_input_save-${note._id}`} onClick={handleSave} disabled={isSaveButtonDisabled()}> 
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
            {note.author ?
              `By ${note.author.name} (${note.author.email})` :
              'No author'}
          </small>
          <div dangerouslySetInnerHTML={{ __html: sanitizeContent }} />
          {canEdit &&(
            <div className="note-actions">
              <button data-testid={`edit-${note._id}`} onClick={() => setIsEditing(true)}>
                Edit
              </button>
              <button data-testid={`delete-${note._id}`} onClick={() => onDeleteNote(note._id)}>
                Delete
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NotesList;