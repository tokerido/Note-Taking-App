import React, { useEffect, useState } from 'react';
import './App.css';
import NotesList from './components/NotesList.tsx';
import Pagination from './components/Pagination.tsx';
import axios from 'axios';
import { Note } from './types.ts'
// gg


const App: React.FC = () => {
  //state for notes preseneted currently
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  //state for number of notes
  const [totalNotes, setTotalNotes] = useState<number>(0);
  const POSTS_PER_PAGE = 10;
  const NOTES_URL = 'http://localhost:3001/notes';

  //updated only when a buttons pressed in pagination
  const fetchNotes = (page: number) => {
    axios.get(NOTES_URL, {
      params: {
        _page: page,
        _per_page: POSTS_PER_PAGE
      }
    })
    .then(response => {
      //calculate number of notes-
      const total = parseInt(response.headers['x-total-count'] 
        // || '0', 10
        );
      setTotalNotes(total);
      setNotes(response.data);
    })
    .catch(error => {
      console.log("Encountered an error:", error);
    });
  };
//every time currentpage changes , fetch notes called
  useEffect(() => {
    fetchNotes(currentPage);
  }, [currentPage]);

  //for the pagination call
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const totalPages = Math.ceil(totalNotes / POSTS_PER_PAGE);

  return (
    <div className="App">
      <h1>Notes App</h1>
      <NotesList notes={notes} />
      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={handlePageChange} 
      />
    </div>
  );
};

export default App;