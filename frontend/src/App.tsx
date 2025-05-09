import React, { useEffect, useState } from 'react';
import './App.css';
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
  const [newNoteTitle, setNewNoteTitle] = useState<string>(''); // New state for the title input field
  const [newNoteAuthorName, setNewNoteAuthorName] = useState<string>(''); // New state for the author name input field
  const [newNoteAuthorEmail, setNewNoteAuthorEmail] = useState<string>(''); // New state for the author email input field
  const POSTS_PER_PAGE = 10;
  const NOTES_URL = process.env.REACT_APP_NOTES_URL || 'http://localhost:3001/notes';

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
        console.log('Fetched notes - total:', total, 'notes:', response.data); // Added console.log
      })
      .catch((error) => {
        setNotification('Error fetching notes. Please try again.');
        console.error('Encountered an error:', error);
      });
  };

  useEffect(() => {
    fetchNotes(currentPage);
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAddNote = (content: string) => {
    const newNote = {
      title: newNoteTitle,
      content,
      author: { name: newNoteAuthorName, email: newNoteAuthorEmail },
    };

    axios
      .post(NOTES_URL, newNote)
      .then(() => {
        setNotification('Added a new note');
        fetchNotes(currentPage);
        setNewNoteContent(''); // Clear the input field after adding the note
        setNewNoteTitle(''); // Clear the title input field after adding the note
        setNewNoteAuthorName(''); // Clear the author name input field after adding the note
        setNewNoteAuthorEmail(''); // Clear the author email input field after adding the note
      })
      .catch((error) => {
        setNotification('Error adding note. Please try again.');
        console.error('Error adding note:', error);
      });
  };

  const handleEditNote = (
    id: string,
    updatedNote: { title: string; author: { name: string; email: string }; content: string }
  ) => {
    axios
      .put(`${NOTES_URL}/${id}`, updatedNote)
      .then(() => {
        setNotification('Note updated');
        fetchNotes(currentPage);
      })
      .catch((error) => {
        setNotification('Error updating note. Please try again.');
        console.error('Error updating note:', error);
      });
  };

  const handleDeleteNote = (id: string) => {
    console.log('Deleting note with ID:', id);
    axios
      .delete(`${NOTES_URL}/${id}`)
      .then(() => {
        setNotification('Note deleted');
        fetchNotes(currentPage);
      })
      .catch((error) => {
        setNotification('Error deleting note. Please try again.');
        console.error('Error deleting note:', error);
      });
  };

  const totalPages = Math.ceil(totalNotes / POSTS_PER_PAGE);
  console.log('totalNotes:', totalNotes, 'totalPages:', totalPages); // Added console.log

  // Automatically hide notifications after 3 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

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
          onChange={(e) => setNewNoteTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Write a new note author name..."
          value={newNoteAuthorName}
          onChange={(e) => setNewNoteAuthorName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Write a new note author email..."
          value={newNoteAuthorEmail}
          onChange={(e) => setNewNoteAuthorEmail(e.target.value)}
        />
        <textarea
          placeholder="Write a new note content..."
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

      {notes.length === 0 ? (
        <p>No notes available</p>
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

export default App;