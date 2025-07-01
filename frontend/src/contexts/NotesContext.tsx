import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Note } from '../types';

interface NotesState {
  notes: Note[];
  currentPage: number;
  totalNotes: number;
  notification: string | null;
  newNoteTitle: string;
  newNoteAuthorName: string;
  newNoteAuthorEmail: string;
  newNoteContent: string;
   user: {
    token: string | null;
    email: string | null;
  },
  cachedPages: {
    [key: number]: Note[];
  },
  sanitizerOn: boolean;
  sanitizerEverDisabled: boolean;
}

// Initial state - load from localStorage if available
const getInitialState = (): NotesState => {
  const token = localStorage.getItem('token');
  const email = localStorage.getItem('userEmail');
  
  return {
    notes: [],
    currentPage: 1,
    totalNotes: 0,
    notification: null,
    newNoteTitle: '',
    newNoteAuthorName: '',
    newNoteAuthorEmail: '',
    newNoteContent: '',
    user: {
      token: token || null,
      email: email || null
    },
    cachedPages: {},
    sanitizerOn: true, // default
    sanitizerEverDisabled: false // starts false, becomes true once disabled
  };
};

const initialState: NotesState = getInitialState();

// Define action types
type Action = 
  | { type: 'SET_NOTES'; payload: { notes: Note[]; totalNotes: number } }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_NOTIFICATION'; payload: string | null }
  | { type: 'SET_NEW_NOTE_TITLE'; payload: string }
  | { type: 'SET_NEW_NOTE_AUTHOR_NAME'; payload: string }
  | { type: 'SET_NEW_NOTE_AUTHOR_EMAIL'; payload: string }
  | { type: 'SET_NEW_NOTE_CONTENT'; payload: string }
  | { type: 'CLEAR_NEW_NOTE_FORM' }
  | { type: 'ADD_NOTE'; payload: Note }
  | { type: 'UPDATE_NOTE'; payload: Note }
  | { type: 'DELETE_NOTE'; payload: string }
  | { type: 'SET_USER'; payload: { token: string; email: string; } }
  | { type: 'LOGOUT' }
  | { type: 'CACHE_PAGE'; payload: { page: number; notes: Note[] } }
  | { type: 'REMOVE_FROM_CACHE'; payload: number }
  | { type: 'CLEAR_CACHE' }
  | { type: 'DISABLE_SANITIZER' };

// Reducer function
const notesReducer = (state: NotesState, action: Action): NotesState => {
  switch (action.type) {
    case 'SET_NOTES':
      return {
        ...state,
        notes: action.payload.notes,
        totalNotes: action.payload.totalNotes
      };
    case 'SET_PAGE':
      return {
        ...state,
        currentPage: action.payload
      };
    case 'SET_NOTIFICATION':
      return {
        ...state,
        notification: action.payload
      };
    case 'SET_NEW_NOTE_TITLE':
      return {
        ...state,
        newNoteTitle: action.payload
      };
    case 'SET_NEW_NOTE_AUTHOR_NAME':
      return {
        ...state,
        newNoteAuthorName: action.payload
      };
    case 'SET_NEW_NOTE_AUTHOR_EMAIL':
      return {
        ...state,
        newNoteAuthorEmail: action.payload
      };
    case 'SET_NEW_NOTE_CONTENT':
      return {
        ...state,
        newNoteContent: action.payload
      };
    case 'CLEAR_NEW_NOTE_FORM':
      return {
        ...state,
        newNoteTitle: '',
        newNoteAuthorName: '',
        newNoteAuthorEmail: '',
        newNoteContent: ''
      };
    case 'ADD_NOTE':
      return {
        ...state,
        notes: [action.payload, ...state.notes.slice(0, 9)], // Add to start, maintain 10 max
        totalNotes: state.totalNotes + 1
      };
    case 'UPDATE_NOTE':
      return {
        ...state,
        notes: state.notes.map(note => 
          note._id === action.payload._id ? action.payload : note
        )
      };
    case 'DELETE_NOTE':
      return {
        ...state,
        notes: state.notes.filter(note => note._id !== action.payload),
        totalNotes: state.totalNotes - 1
      };
    case 'SET_USER':
      // Store in localStorage for persistence
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('userEmail', action.payload.email);
      return {
        ...state,
        user: action.payload
      };
    case 'LOGOUT':
      // Clear from localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userName');
      return {
        ...state,
        user: {
          token: null,
          email: null
        }
      };

    case 'CACHE_PAGE':
      return {
        ...state,
        cachedPages: {
          ...state.cachedPages,
          [action.payload.page]: action.payload.notes
        }
      };

      case 'REMOVE_FROM_CACHE':
        const newCachedPages = { ...state.cachedPages };
        delete newCachedPages[action.payload];
        return {
          ...state,
          cachedPages: newCachedPages
        };

        case 'CLEAR_CACHE':
          return {
            ...state,
            cachedPages: {},
            currentPage: state.currentPage
          };

        case 'DISABLE_SANITIZER':
          return {
            ...state,
            sanitizerOn: false,
            sanitizerEverDisabled: true
          };
    default:
      return state;
  }
};

// Create context
interface NotesContextProps {
  state: NotesState;
  dispatch: React.Dispatch<Action>;
}

const NotesContext = createContext<NotesContextProps | undefined>(undefined);

// Context provider component
export function NotesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(notesReducer, initialState);

  return (
    <NotesContext.Provider value={{ state, dispatch }}>
      {children}
    </NotesContext.Provider>
  );
}

// Custom hook to use the notes context
export function useNotes() {
  const context = useContext(NotesContext);
  if (context === undefined) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
}