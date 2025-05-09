import React from 'react';
import { PaginationProps } from '../types';

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  // Determine which page buttons to show
  const getPageButtons = () => {
    let buttonsArr = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        buttonsArr.push(i);
      }
    } else {
      if (currentPage < 3) { // First 3 pages
        buttonsArr = [1, 2, 3, 4, 5];
      } else if (currentPage > totalPages - 2) { // Last 3 pages
        buttonsArr = [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
      } else {  // Middle pages
        buttonsArr = [currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2];
      }
    }
    return buttonsArr;
  };

  const pageButtons = getPageButtons();

  if (totalPages === 0) {
    return null; // Hide pagination when there are no notes
  }

  return (
    <div className="pagination">
      <button
        name="first"
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
      >
        First
      </button>
      <button
        name="previous"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </button>

      {pageButtons.map(page => (
        <button
          key={page}
          name={`page-${page}`}
          onClick={() => onPageChange(page)}
          className={currentPage === page ? 'active' : ''}
        >
          {page}
        </button>
      ))}

      <button
        name="next"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
      </button>
      <button
        name="last"
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
      >
        Last
      </button>
    </div>
  );
};

export default Pagination;