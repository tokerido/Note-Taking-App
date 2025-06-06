import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import NotesList from './components/NotesList';
import Pagination from './components/Pagination';
import { useNotes } from './contexts/NotesContext';
import { Note } from './types';
import LoginForm from './components/LoginForm';
import CreateUserForm from './components/CreateUserForm';

// TODO: Update API_URL constant - when backend over:


const API_URL = process.env.REACT_APP_NOTES_URL || 'http://localhost:3001/notes';
const POSTS_PER_PAGE = 10;

// Add this before MainContent component:
const axiosWithAuth = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosWithAuth.interceptors.request.use(config => {
  const token = localStorage.getItem('token'); // Get token from storage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const MainContent: React.FC = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useNotes();
  const { 
    notes, 
    currentPage, 
    totalNotes, 
    notification,
    newNoteTitle,
    newNoteAuthorName,
    newNoteAuthorEmail,
    newNoteContent,
    user
  } = state;

  const [showAddNoteForm, setShowAddNoteForm] = React.useState(false);
  const totalPages = Math.max(1, Math.ceil(totalNotes / 10));

  useEffect(() => {
    const fetchNotes = async () => {
      if (state.cachedPages[currentPage]) {
        dispatch({ 
          type: 'SET_NOTES', 
          payload: { 
            notes: state.cachedPages[currentPage],
            totalNotes: totalNotes 
          } 
        });
        return;
      }
      try {
        // Use:
            const response = await axiosWithAuth.get('', {
              params: {
                _page: currentPage,
                _per_page: POSTS_PER_PAGE,
              }
            });
        // const response = await axios.get(API_URL, {
        //   params: {
        //     _page: currentPage,
        //     _per_page: POSTS_PER_PAGE,
        //   },
        //   headers: user?.token ? {
        //     'Authorization': `Bearer ${user.token}`
        //   } : {}
        // });
        // Cache the response
        dispatch({ 
          type: 'CACHE_PAGE', 
          payload: { 
            page: currentPage,
            notes: response.data 
          } 
        });

        dispatch({ 
          type: 'SET_NOTES', 
          payload: { 
            notes: response.data, 
            totalNotes: parseInt(response.headers['x-total-count'] || '0')
          } 
        });
        // Pre-fetch next page
        if (currentPage < totalPages) {
          const nextPageResponse = await axios.get(API_URL, {
            params: {
              _page: currentPage + 1,
              _per_page: POSTS_PER_PAGE,
            },
            headers: user?.token ? {
              'Authorization': `Bearer ${user.token}`
            } : {}
          });

          dispatch({ 
            type: 'CACHE_PAGE', 
            payload: { 
              page: currentPage + 1,
              notes: nextPageResponse.data 
            } 
          });
        }
      } catch (error) {
        console.error('Error fetching notes:', error);
        dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to load notes' });
      }
    };

    fetchNotes();
  }, [currentPage, user?.token]);

  const handlePageChange = (page: number) => {
    dispatch({ type: 'SET_PAGE', payload: page });
  };

  const isAuthorValid = () => {
    if (!newNoteAuthorName.trim() && !newNoteAuthorEmail.trim()) return true;
    return !!newNoteAuthorName.trim() && !!newNoteAuthorEmail.trim();
  };

  const isSaveButtonDisabled = () => {
    if (!newNoteTitle.trim() || !newNoteContent.trim()) {
      return true;
    }
    return !isAuthorValid();
  };

  const handleAddNote = async () => {
    try {
      if (!newNoteTitle.trim() || !newNoteContent.trim()) {
        dispatch({ type: 'SET_NOTIFICATION', payload: 'Title and content are required' });
        return;
      }

      const author = (newNoteAuthorName.trim() && newNoteAuthorEmail.trim()) 
        ? { name: newNoteAuthorName, email: newNoteAuthorEmail } 
        : null;

      const response = await axios.post(API_URL, {
        title: newNoteTitle,
        author,
        content: newNoteContent
      }, {
        headers: user?.token ? {
          'Authorization': `Bearer ${user.token}`
        } : {}
      });

      dispatch({ type: 'ADD_NOTE', payload: response.data });
      dispatch({ type: 'CLEAR_NEW_NOTE_FORM' });
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Added a new note' });
      setShowAddNoteForm(false);

      setTimeout(() => {
        dispatch({ type: 'SET_NOTIFICATION', payload: null });
      }, 3000);
    } catch (error) {
      console.error('Error adding note:', error);
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to add note' });
    }
  };

  const handleCancelAddNote = () => {
    dispatch({ type: 'CLEAR_NEW_NOTE_FORM' });
    setShowAddNoteForm(false);
  };

  const handleEditNote = async (id: string, updatedNote: Note) => {
    try {
      if (!updatedNote.title.trim() || !updatedNote.content.trim()) {
        dispatch({ type: 'SET_NOTIFICATION', payload: 'Title and content are required' });
        return;
      }

      if (updatedNote.author && (!updatedNote.author.name || !updatedNote.author.email)) {
        dispatch({ type: 'SET_NOTIFICATION', payload: 'Author name and email are required if author is provided' });
        return;
      }

      const response = await axios.put(`${API_URL}/${id}`, updatedNote, {
        headers: user?.token ? {
          'Authorization': `Bearer ${user.token}`
        } : {}
      });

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

  const handleDeleteNote = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: user?.token ? {
          'Authorization': `Bearer ${user.token}`
        } : {}
      });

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
      <div className="notification"><h2>{notification || 'Notification area'}</h2></div>

      {!user?.token ? (
        <div>
          <button data-testid="go_to_login_button" onClick={() => navigate('/login')}>
            Go to Login
          </button>
          <button data-testid="go_to_create_user_button" onClick={() => navigate('/create-user')}>
            Create New User
          </button>
        </div>
      ) : (
        <>
          <button data-testid="logout" onClick={() => dispatch({ type: 'LOGOUT' })}>
            Logout
          </button>
          
          {!showAddNoteForm ? (
            <button 
              name="add_new_note"
              className='add-note-button'
              onClick={() => setShowAddNoteForm(true)}
            >
              Add New Note
            </button>
          ) : (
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
                name="text_input_new_note"
                placeholder="Write a new note content..."
                value={newNoteContent}
                onChange={(e) => dispatch({ type: 'SET_NEW_NOTE_CONTENT', payload: e.target.value })}
              />
              <div className="form-actions">
                <button
                  name="text_input_save_new_note"
                  onClick={handleAddNote}
                  disabled={isSaveButtonDisabled()}
                >
                  Save
                </button>
                <button
                  name="text_input_cancel_new_note"
                  onClick={handleCancelAddNote}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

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
        </>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainContent />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/create-user" element={<CreateUserForm />} />
      </Routes>
    </Router>
  );
};

export default App;