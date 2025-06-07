import React from 'react'
import { NotesListProps } from '../types'

const NotesList: React.FC<NotesListProps> = ({ notes }) => {
  return (
    <div id="notes-list">
      {notes.map(note => (
        <div className="note" id={note.id.toString()} key={note.id}>
          <h2>{note.title}</h2>
          <small>By {note.author.name}</small>
          <br />
          <small>Mail: {note.author.email}</small>
          <br />
          {note.content}
        </div>
      ))}
    </div>
  );
};

export default NotesList;

