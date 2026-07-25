import React, { useEffect, useState } from 'react';
import api from '../services/api';
import BookCard from '../components/BookCard';
import SearchFilter from '../components/SearchFilter';

const Home = () => {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    keyword: '',
    genre: '',
    minPrice: '',
    maxPrice: '',
    minRating: '',
    sort: '',
  });

  const fetchBooks = async (targetPage = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters, page: targetPage, limit: 12 };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await api.get('/books', { params });
      setBooks(data.books);
      setPage(data.page);
      setPages(data.pages);
    } catch (err) {
      setError('Failed to load books. Please check your connection to the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return (
    <div className="container py-4">
      <h2 className="mb-4">Browse Our Collection</h2>
      <SearchFilter filters={filters} onChange={setFilters} />

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border brand-btn" role="status" />
        </div>
      ) : books.length === 0 ? (
        <div className="alert alert-info">No books match your search. Try adjusting the filters.</div>
      ) : (
        <>
          <div className="row">
            {books.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>

          {pages > 1 && (
            <nav className="d-flex justify-content-center mt-3">
              <ul className="pagination">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => fetchBooks(p)}>
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
