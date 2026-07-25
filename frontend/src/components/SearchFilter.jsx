import React, { useEffect, useState } from 'react';
import api from '../services/api';

const SearchFilter = ({ filters, onChange }) => {
  const [genres, setGenres] = useState([]);
  const [local, setLocal] = useState(filters);

  useEffect(() => {
    api.get('/books/genres').then((res) => setGenres(res.data)).catch(() => {});
  }, []);

  const handleChange = (field, value) => {
    setLocal((prev) => ({ ...prev, [field]: value }));
  };

  const applyFilters = (e) => {
    e.preventDefault();
    onChange(local);
  };

  const resetFilters = () => {
    const cleared = {
      keyword: '',
      genre: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      sort: '',
    };
    setLocal(cleared);
    onChange(cleared);
  };

  return (
    <form className="card p-3 mb-4 shadow-sm" onSubmit={applyFilters}>
      <div className="row g-2 align-items-end">
        <div className="col-md-3">
          <label className="form-label small mb-1">Search</label>
          <input
            type="text"
            className="form-control"
            placeholder="Title, author, genre..."
            value={local.keyword || ''}
            onChange={(e) => handleChange('keyword', e.target.value)}
          />
        </div>
        <div className="col-md-2">
          <label className="form-label small mb-1">Genre</label>
          <select
            className="form-select"
            value={local.genre || ''}
            onChange={(e) => handleChange('genre', e.target.value)}
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <label className="form-label small mb-1">Min Price</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={local.minPrice || ''}
            onChange={(e) => handleChange('minPrice', e.target.value)}
          />
        </div>
        <div className="col-md-2">
          <label className="form-label small mb-1">Max Price</label>
          <input
            type="number"
            min="0"
            className="form-control"
            value={local.maxPrice || ''}
            onChange={(e) => handleChange('maxPrice', e.target.value)}
          />
        </div>
        <div className="col-md-2">
          <label className="form-label small mb-1">Min Rating</label>
          <select
            className="form-select"
            value={local.minRating || ''}
            onChange={(e) => handleChange('minRating', e.target.value)}
          >
            <option value="">Any</option>
            {[4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r}+ stars
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-1 d-grid">
          <button type="submit" className="btn brand-btn text-white">
            Go
          </button>
        </div>
      </div>
      <div className="row g-2 mt-2 align-items-end">
        <div className="col-md-3">
          <label className="form-label small mb-1">Sort By</label>
          <select
            className="form-select"
            value={local.sort || ''}
            onChange={(e) => {
              const updated = { ...local, sort: e.target.value };
              setLocal(updated);
              onChange(updated);
            }}
          >
            <option value="">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Highest Rated</option>
            <option value="title_asc">Title: A-Z</option>
          </select>
        </div>
        <div className="col-md-2">
          <button type="button" className="btn btn-outline-secondary w-100" onClick={resetFilters}>
            Clear Filters
          </button>
        </div>
      </div>
    </form>
  );
};

export default SearchFilter;
