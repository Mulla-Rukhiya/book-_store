import React from 'react';
import { Link } from 'react-router-dom';

const BookCard = ({ book }) => {
  return (
    <div className="col-sm-6 col-md-4 col-lg-3 mb-4">
      <div className="card book-card shadow-sm">
        <img src={book.coverImage} alt={book.title} className="card-img-top book-cover" />
        <div className="card-body d-flex flex-column">
          <h6 className="card-title mb-1">{book.title}</h6>
          <p className="text-muted small mb-1">{book.author}</p>
          <span className="badge bg-secondary align-self-start mb-2">{book.genre}</span>
          <div className="mb-2">
            <span className="rating-stars">{'★'.repeat(Math.round(book.rating))}</span>
            <span className="text-muted">{'★'.repeat(5 - Math.round(book.rating))}</span>
            <small className="text-muted ms-1">({book.numReviews})</small>
          </div>
          <div className="mt-auto d-flex justify-content-between align-items-center">
            <span className="price-tag">${book.price.toFixed(2)}</span>
            <Link to={`/books/${book._id}`} className="btn brand-btn btn-sm text-white">
              View
            </Link>
          </div>
          {book.stock === 0 && <small className="text-danger mt-1">Out of stock</small>}
        </div>
      </div>
    </div>
  );
};

export default BookCard;
