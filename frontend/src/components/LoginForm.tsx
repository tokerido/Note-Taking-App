import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotes } from '../contexts/NotesContext';
import axios from 'axios';
const LoginForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { dispatch } = useNotes();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:3001/api/users/login', {
        username,
        password
      });
      
      dispatch({ 
        type: 'SET_USER', 
        payload: { 
          token: response.data.token,
          email: response.data.email 
        } 
      });
      navigate('/');
    } catch (error) {
      // Show error message to user
      console.error('Login failed:', error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        // Set error state or show notification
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