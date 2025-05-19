import React, { useEffect } from 'react';
import axios from 'axios';
import './App.css';
import NotesList from './components/NotesList';
import Pagination from './components/Pagination';
import { useNotes } from './contexts/NotesContext';
import { Note } from './types';

const API_URL = 'http://localhost:3001/api';

const App: React.FC = () => {
  const { state, dispatch } = useNotes();
  const { 
    notes, 
    currentPage, 
    totalNotes, 
    notification,
    newNoteTitle,
    newNoteAuthorName,
    newNoteAuthorEmail,
    newNoteContent
  } = state;

  // Calculate total pages
  const totalPages = Math.max(1, Math.ceil(totalNotes / 10));

  // Fetch notes when page changes
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await axios.get(`${API_URL}/notes?_page=${currentPage}&_per_page=10`);
        dispatch({ 
          type: 'SET_NOTES', 
          payload: { 
            notes: response.data, 
            totalNotes: parseInt(response.headers['x-total-count'] || '0') 
          } 
        });
      } catch (error) {
        console.error('Error fetching notes:', error);
        dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to load notes' });
      }
    };

    fetchNotes();
  }, [currentPage]);

  // Handle page change
  const handlePageChange = (page: number) => {
    dispatch({ type: 'SET_PAGE', payload: page });
  };

  // Validate author fields
  const isAuthorValid = () => {
    if (!newNoteAuthorName && !newNoteAuthorEmail) return true;
    return !!newNoteAuthorName && !!newNoteAuthorEmail;
  };

  // Disable Add Note button if validation fails
  const isAddNoteButtonDisabled = () => {
  // Check if title and content are filled
  if (!newNoteTitle.trim() || !newNoteContent.trim()) {
    return true;
  }

  // Check if author is valid (both name and email are provided, or neither is provided)
  const isAuthorValid =
    (!newNoteAuthorName.trim() && !newNoteAuthorEmail.trim()) || // Both are empty
    (newNoteAuthorName.trim() && newNoteAuthorEmail.trim());     // Both are filled

  return !isAuthorValid;
};

  // Handle adding a new note
 // Update handleAddNote function
const handleAddNote = async () => {
  try {
    // Validate title and content
    if (!newNoteTitle.trim() || !newNoteContent.trim()) {
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Title and content are required' });
      return;
    }

    const author = (newNoteAuthorName.trim() && newNoteAuthorEmail.trim()) 
      ? { name: newNoteAuthorName, email: newNoteAuthorEmail } 
      : null;

    const response = await axios.post(`${API_URL}/notes`, {
      title: newNoteTitle,
      author,
      content: newNoteContent
    });

    dispatch({ type: 'ADD_NOTE', payload: response.data });
    dispatch({ type: 'CLEAR_NEW_NOTE_FORM' });
    dispatch({ type: 'SET_NOTIFICATION', payload: 'Added a new note' });

    setTimeout(() => {
      dispatch({ type: 'SET_NOTIFICATION', payload: null });
    }, 3000);

  } catch (error) {
    console.error('Error adding note:', error);
    dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to add note' });
  }
};

  // Handle editing a note
const handleEditNote = async (id: string, updatedNote: Note) => {
  try {
    // Validate title and content
    if (!updatedNote.title.trim() || !updatedNote.content.trim()) {
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Title and content are required' });
      return;
    }

    // Validate author fields
    if (updatedNote.author && (!updatedNote.author.name || !updatedNote.author.email)) {
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Author name and email are required if author is provided' });
      return;
    }

    const response = await axios.put(`${API_URL}/notes/${id}`, updatedNote);

    dispatch({ type: 'UPDATE_NOTE', payload: response.data });
    dispatch({ type: 'SET_NOTIFICATION', payload: 'Note updated' });

    setTimeout(() => {
      dispatch({ type: 'SET_NOTIFICATION', payload: null });
    }, 3000);

  } catch (error) {
    console.error('Error updating note:', error);
    dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to update note' });
  }
};
  // Handle deleting a note
  const handleDeleteNote = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/notes/${id}`);

      dispatch({ type: 'DELETE_NOTE', payload: id });
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Note deleted' });

      setTimeout(() => {
        dispatch({ type: 'SET_NOTIFICATION', payload: null });
      }, 3000);

    } catch (error) {
      console.error('Error deleting note:', error);
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to delete note' });
    }
  };

  return (
    <div className="App">
      <h1>Notes App</h1>
      {notification && <div className="notification">{notification}</div>}

      {/* Add Note Form */}
      <div className="add-note-form">
        <input
          type="text"
          placeholder="Write a new note title..."
          value={newNoteTitle}
          onChange={(e) => dispatch({ type: 'SET_NEW_NOTE_TITLE', payload: e.target.value })}
        />
        <input
          type="text"
          placeholder="Write a new note author name..."
          value={newNoteAuthorName}
          onChange={(e) => dispatch({ type: 'SET_NEW_NOTE_AUTHOR_NAME', payload: e.target.value })}
        />
        <input
          type="email"
          placeholder="Write a new note author email..."
          value={newNoteAuthorEmail}
          onChange={(e) => dispatch({ type: 'SET_NEW_NOTE_AUTHOR_EMAIL', payload: e.target.value })}
        />
        <textarea
          placeholder="Write a new note content..."
          value={newNoteContent}
          onChange={(e) => dispatch({ type: 'SET_NEW_NOTE_CONTENT', payload: e.target.value })}
        />
        <button
          onClick={handleAddNote}
          disabled={isAddNoteButtonDisabled()}
        >
          Add Note
        </button>
      </div>

      {notes.length === 0 ? (
        <p>No notes available.</p>
      ) : (
        <NotesList
          notes={notes}
          onEditNote={handleEditNote}
          onDeleteNote={handleDeleteNote}
        />
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default App;