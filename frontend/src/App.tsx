import React, { useEffect, useState } from 'react';
import './App.css'; // Assuming you have a CSS file for styles
import NotesList from './components/NotesList';
import Pagination from './components/Pagination';
import axios from 'axios';
import { Note } from './types';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalNotes, setTotalNotes] = useState<number>(0);
  const [notification, setNotification] = useState<string | null>(null);
  const [newNoteContent, setNewNoteContent] = useState<string>(''); // New state for the input field
  const POSTS_PER_PAGE = 10;
  const NOTES_URL = 'http://localhost:3001/notes';

  const fetchNotes = (page: number) => {
    axios
      .get(NOTES_URL, {
        params: {
          _page: page,
          _per_page: POSTS_PER_PAGE,
        },
      })
      .then((response) => {
        const total = parseInt(response.headers['x-total-count'], 10);
        setTotalNotes(total);
        setNotes(response.data);
      })
      .catch((error) => {
        console.log('Encountered an error:', error);
      });
  };

  useEffect(() => {
    fetchNotes(currentPage);
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAddNote = (content: string) => {
    axios
      .post(NOTES_URL, { content })
      .then(() => {
        setNotification('Added a new note');
        fetchNotes(currentPage);
        setNewNoteContent(''); // Clear the input field after adding the note
      })
      .catch((error) => {
        console.log('Error adding note:', error);
      });
  };

  const handleEditNote = (id: string, content: string) => {
    axios
      .put(`${NOTES_URL}/${id}`, { content })
      .then(() => {
        setNotification('Note updated');
        fetchNotes(currentPage);
      })
      .catch((error) => {
        console.log('Error updating note:', error);
      });
  };

  const handleDeleteNote = (id: string) => {
    axios
      .delete(`${NOTES_URL}/${id}`)
      .then(() => {
        setNotification('Note deleted');
        fetchNotes(currentPage);
      })
      .catch((error) => {
        console.log('Error deleting note:', error);
      });
  };

  const totalPages = Math.ceil(totalNotes / POSTS_PER_PAGE);

  return (
    <div className="App">
      <h1>Notes App</h1>
      {notification && <div className="notification">{notification}</div>}

      {/* Add Note Form */}
      <div className="add-note-form">
        <textarea
          placeholder="Write a new note..."
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
        />
        <button
          onClick={() => handleAddNote(newNoteContent)}
          disabled={!newNoteContent.trim()} // Disable button if input is empty
        >
          Add Note
        </button>
      </div>

      <NotesList
        notes={notes}
        onEditNote={handleEditNote}
        onDeleteNote={handleDeleteNote}
      />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default App;