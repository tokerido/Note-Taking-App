import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotes } from '../contexts/NotesContext';
import axios from 'axios';

const API_URL = process.env.REACT_APP_NOTES_URL || 'http://localhost:3001/api';

const LoginForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { dispatch } = useNotes();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Form validation
    if (!username.trim() || !password.trim()) {
      alert('Username and password are required');
      return;
    }
      try {
      const response = await axios.post(`${API_URL}/users/login`, {
        username,
        password
      });
        // Set user first
      dispatch({ 
        type: 'SET_USER', 
        payload: { 
          token: response.data.token,
          email: response.data.email 
        } 
      });

      // Store username for display
      localStorage.setItem('userName', response.data.username || username);

      // Clear cache
      dispatch({ type: 'CACHE_PAGE', payload: { page: 1, notes: [] } });
      
      // Set page and immediately fetch notes for page 1
      const notesResponse = await axios.get(`${process.env.REACT_APP_NOTES_URL}/notes`, {
        params: {
          _page: 1,
          _per_page: 10,
        }
      });

      // Update the notes state with the fetched data
      dispatch({ 
        type: 'SET_NOTES', 
        payload: { 
          notes: notesResponse.data,
          totalNotes: parseInt(notesResponse.headers['x-total-count'] || '0')
        } 
      });

      // Cache the fetched page
      dispatch({ 
        type: 'CACHE_PAGE', 
        payload: { 
          page: 1,
          notes: notesResponse.data 
        } 
      });

      // Finally set the current page
      dispatch({ type: 'SET_PAGE', payload: 1 });
      
      navigate('/');
    } catch (error) {
      console.error('Login failed:', error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        alert('Invalid username or password');
      }
    }
};
  return (
    <form data-testid="login_form" onSubmit={handleSubmit}>
      <input
        type="text"
        data-testid="login_form_username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Username"
      />
      <input
        type="password"
        data-testid="login_form_password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <button type="submit" data-testid="login_form_login">Login</button>
    </form>
  );
};

export default LoginForm;