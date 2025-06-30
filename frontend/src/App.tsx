import React, { useEffect , useRef} from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import NotesList from './components/NotesList';
import Pagination from './components/Pagination';
import { useNotes } from './contexts/NotesContext';
import { Note } from './types';
import LoginForm from './components/LoginForm';
import CreateUserForm from './components/CreateUserForm';

const API_URL = process.env.REACT_APP_NOTES_URL || 'http://localhost:3001/api';
const POSTS_PER_PAGE = 10;


const axiosWithAuth = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosWithAuth.interceptors.request.use(config => {
  const token = localStorage.getItem('token'); // Gets token from storage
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
    newNoteContent,
    user,
    sanitizerOn
  } = state;

  const [showAddNoteForm, setShowAddNoteForm] = React.useState(false);
  const totalPages = Math.max(1, Math.ceil(totalNotes / 10));
  const fetchingRef = useRef<Set<number>>(new Set());

useEffect(() => {
  const fetchAndCachePages = async () => {

  // Prevent multiple fetches for the same page
  if (fetchingRef.current.has(currentPage)) {
    return; // Already fetching this page
  }

  try {
    // Calculate the window of pages to cache
    let start = 0;
    let end = 0;

    if (currentPage <= 3) {
      start = 1;
      end = Math.min(5, totalPages);
    } else if (currentPage >= totalPages - 2) {
      start = Math.max(1, totalPages - 4);
      end = totalPages;
    } else {
      start = currentPage - 2;
      end = currentPage + 2;
    }

    const pagesToCache = [];
    for (let i = start; i <= end; i++) {
      pagesToCache.push(i);
    }

    // Mark as fetching
    fetchingRef.current.add(currentPage);

    // Check if current page is in cache first
    if (state.cachedPages[currentPage]) {
      // Use cached data for current page
      dispatch({ 
        type: 'SET_NOTES', 
        payload: { 
          notes: state.cachedPages[currentPage],
          totalNotes: state.totalNotes
        } 
      });
    } else {
      // Fetch current page if not in cache
      const currentPageResponse = await axios.get(`${API_URL}/notes`, {
        params: {
          _page: currentPage,
          _per_page: POSTS_PER_PAGE,
        }
      });

      // Set the current page notes
      dispatch({ 
        type: 'SET_NOTES', 
        payload: { 
          notes: currentPageResponse.data,
          totalNotes: parseInt(currentPageResponse.headers['x-total-count'] || '0')
        } 
      });

      // Cache the current page
      dispatch({ 
        type: 'CACHE_PAGE', 
        payload: { 
          page: currentPage,
          notes: currentPageResponse.data 
        } 
      });
    }
      
      // Fetch and cache other pages
      const fetchPromises = pagesToCache
        .filter(page => page !== currentPage) // Skip current page as we already fetched it
        .map(async (page) => {
          if (!state.cachedPages[page]) {
            const response = await axios.get(`${API_URL}/notes`, {
              params: {
                _page: page,
                _per_page: POSTS_PER_PAGE,
              }
            });

            dispatch({ 
              type: 'CACHE_PAGE', 
              payload: { page, notes: response.data } 
            });
          }
        });

      await Promise.all(fetchPromises);

      // Clean up pages outside the window
      Object.keys(state.cachedPages).forEach(pageStr => {
        const page = Number(pageStr);
        if (page < start || page > end) {
          dispatch({ type: 'REMOVE_FROM_CACHE', payload: page });
        }
      });

    } catch (error) {
      console.error('Error fetching notes:', error);
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to load notes' });
    } finally {
      // Clean up fetching state
      fetchingRef.current.delete(currentPage);
    }
  };

  fetchAndCachePages();
}, [currentPage, totalPages]);

  const handlePageChange = (page: number) => {
    dispatch({ type: 'SET_PAGE', payload: page });
  };

  const isSaveButtonDisabled = () => {
    return !newNoteTitle.trim() || !newNoteContent.trim() || !newNoteAuthorName.trim();
  };

  const handleAddNote = async () => {
  try {
    if (!newNoteTitle.trim() || !newNoteContent.trim()) {
      dispatch({ type: 'SET_NOTIFICATION', payload: 'Title and content are required' });
      return;
    }

    
    const author = {
      name: newNoteAuthorName.trim(), 
      email: user?.email || ''
    };

   
    const response = await axios.post(`${API_URL}/notes`, {
      title: newNoteTitle,
      content: newNoteContent,
      author: author,
    }, {
      headers: user?.token ? {
        'Authorization': `Bearer ${user.token}`
      } : {}
    });

    // Updates current page's notes
    dispatch({ type: 'ADD_NOTE', payload: response.data });
    
    // Updates cache for page 1 since new notes go there
    if (state.cachedPages[1]) {
      dispatch({ 
        type: 'CACHE_PAGE', 
        payload: { 
          page: 1, 
          notes: [response.data, ...state.cachedPages[1].slice(0, 9)] 
        } 
      });
    }

    // Now we need to update all subsequent cached pages, because they each get the last note from the page before
    const cachedPageNumbers = Object.keys(state.cachedPages)
      .map(Number)
      .filter(page => page > 1)
      .sort((a, b) => a - b);
    
    if (cachedPageNumbers.length > 0) {
      // Re-fetch affected pages
      const fetchPromises = cachedPageNumbers.map(async (page) => {
        const pageResponse = await axios.get(`${API_URL}/notes`, {
          params: {
            _page: page,
            _per_page: POSTS_PER_PAGE,
          }
        });

        dispatch({ 
          type: 'CACHE_PAGE', 
          payload: { 
            page,
            notes: pageResponse.data 
          } 
        });

        // Update displayed notes and total notes count if this is current page
        if (page === currentPage) {
          dispatch({ 
            type: 'SET_NOTES', 
            payload: { 
              notes: pageResponse.data,
              totalNotes: parseInt(pageResponse.headers['x-total-count'] || '0')
            } 
          });
        }
      });

      await Promise.all(fetchPromises);
    }

    // If we're not on page 1, we need to fetch it to update the display
    if (currentPage !== 1) {
      dispatch({ type: 'SET_PAGE', payload: 1 });
    }

    // Clear form and show notification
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

      const response = await axios.put(`${API_URL}/notes/${id}`, updatedNote, {
        headers: user?.token ? {
          'Authorization': `Bearer ${user.token}`
        } : {}
      });

        // Update cache only for current page
      if (state.cachedPages[currentPage]) {
        const updatedCachedNotes = state.cachedPages[currentPage].map(note => 
          note._id === id ? response.data : note
        );
        
        dispatch({ 
          type: 'CACHE_PAGE', 
          payload: { 
            page: currentPage, 
            notes: updatedCachedNotes 
          } 
        });
      }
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
    await axios.delete(`${API_URL}/notes/${id}`, {
      headers: user?.token ? {
        'Authorization': `Bearer ${user.token}`
      } : {}
    });

    // Remove note from current display
    dispatch({ type: 'DELETE_NOTE', payload: id });

    // Determine which pages need to be re-cached
    const pagesToUpdate = [];
    const cachedPageNumbers = Object.keys(state.cachedPages).map(Number).sort((a, b) => a - b);
    
    // Only re-cache current page and subsequent pages up to the last page
    pagesToUpdate.push(...cachedPageNumbers.filter(page => page >= currentPage));

    const fetchPromises = pagesToUpdate.map(async (page) => {
      const pageResponse = await axios.get(`${API_URL}/notes`, {
        params: {
          _page: page,
          _per_page: POSTS_PER_PAGE,
        }
      });

      // Update cache for this page
      dispatch({ 
        type: 'CACHE_PAGE', 
        payload: { 
          page,
          notes: pageResponse.data 
        } 
      });

      // If this is the current page, update the display
      if (page === currentPage) {
        dispatch({ 
          type: 'SET_NOTES', 
          payload: { 
            notes: pageResponse.data,
            totalNotes: parseInt(pageResponse.headers['x-total-count'] || '0')
          } 
        });
      }
    });

    await Promise.all(fetchPromises);

    // If the current page becomes empty and it's not page 1, go to previous page
    if (notes.length === 1 && currentPage > 1) {
      dispatch({ type: 'SET_PAGE', payload: currentPage - 1 });
    }

    dispatch({ type: 'SET_NOTIFICATION', payload: 'Note deleted' });

    setTimeout(() => {
      dispatch({ type: 'SET_NOTIFICATION', payload: null });
    }, 3000);
  } catch (error) {
    console.error('Error deleting note:', error);
    dispatch({ type: 'SET_NOTIFICATION', payload: 'Failed to delete note' });
  }
};

const handleLogout = () => {
  
  // Clears user authentication state
  dispatch({ type: 'LOGOUT' });
  localStorage.removeItem('userName');
};


   return (
  <div className="App">
    <h1>Notes App</h1>
    <div className="notification">
      <h2>{notification || 'Notification area'}</h2>
    </div>

    {!user?.token ? (
      <div>
        <button data-testid="go_to_login_button" onClick={() => navigate('/login')}>
          Go To Login
        </button>
        <button data-testid="go_to_create_user_button" onClick={() => navigate('/create-user')}>
          Create New User
        </button>
      </div>
    ) : (
      <>
        <div>
          <button data-testid="logout" onClick={handleLogout}>
            Logout
          </button>

          <button 
            data-testid="sanitizer"
            className={`sanitizer-button ${sanitizerOn ? 'on' : 'off'}`}
            onClick={() => {
              dispatch({ type: 'SET_NOTIFICATION', payload: `Sanitizer turned ${!sanitizerOn ? 'ON, reloading app...' : 'OFF'}` });
              dispatch({ type: 'TOGGLE_SANITIZER', payload: !sanitizerOn });
              
              setTimeout(() => {
                dispatch({ type: 'SET_NOTIFICATION', payload: null });
                if (!sanitizerOn) {
                  window.location.reload();
                }
              }, 3000);

            }}>
            Sanitizer: {sanitizerOn ? 'ON' : 'OFF'}
          </button>
          
          {!showAddNoteForm ? (
            <button 
              name="add_new_note"
              className='add-note-button'
              onClick={() => {
                setShowAddNoteForm(true);
                // Sets author details when opening form
                dispatch({ type: 'SET_NEW_NOTE_AUTHOR_NAME', payload: localStorage.getItem('userName') || '' });
                dispatch({ type: 'SET_NEW_NOTE_AUTHOR_EMAIL', payload: user?.email || '' });
              }}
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
                data-testid="input_new_note_title"
              />
              <input
                type="text"
                placeholder="Author name"
                value={newNoteAuthorName}
                onChange={(e) => dispatch({ type: 'SET_NEW_NOTE_AUTHOR_NAME', payload: e.target.value })}
                data-testid="input_new_note_author_name"
              />
              <input
                type="email"
                placeholder="Author email"
                value={user?.email || ''} // Uses logged-in user's email
                disabled={true}
                data-testid="input_new_note_author_email"
              />
              <textarea
                name="text_input_new_note"
                placeholder="Write a new note content..."
                value={newNoteContent}
                onChange={(e) => dispatch({ type: 'SET_NEW_NOTE_CONTENT', payload: e.target.value })}
                data-testid="input_new_note_content"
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
        </div>
      </>
    )}

    {}
    {notes.length === 0 ? (
      <p>No notes available.</p>
    ) : (
      <NotesList
        key={`notes-list-${sanitizerOn}`}
        notes={notes}
        onEditNote={handleEditNote}
        onDeleteNote={handleDeleteNote}
        sanitizerStatus={sanitizerOn}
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