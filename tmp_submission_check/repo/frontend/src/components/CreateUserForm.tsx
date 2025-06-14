import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
const CreateUserForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
    if (!name.trim() || !email.trim() || !username.trim() || !password.trim()) {
      alert('All fields are required');
      return;
    }
      await axios.post('http://localhost:3001/api/users/create-user', {
        name,
        email,
        username,
        password
      });
      navigate('/');    } 
      catch (error) {
        console.error('User creation failed:', error);
      // Show error message to user
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error || 'Failed to create user';
        alert(errorMessage);
      } else {
        alert('Failed to create user');
      }
    }
};

  return (
    <form data-testid="create_user_form" onSubmit={handleSubmit}>
      <input
        type="text"
        data-testid="create_user_form_name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
      />
      <input
        type="email"
        data-testid="create_user_form_email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="text"
        data-testid="create_user_form_username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Username"
      />
      <input
        type="password"
        data-testid="create_user_form_password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <button type="submit" data-testid="create_user_form_create_user">
        Create User
      </button>
    </form>
  );
};

export default CreateUserForm;