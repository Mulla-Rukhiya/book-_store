import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const BookDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [bookRes, reviewsRes] = await Promise.all([
        api.get(`/books/${id}`),
        api.get(`/reviews/book/${id}`),
      ]);
      setBook(bookRes.data);
      setReviews(reviewsRes.data);
    } catch (err) {
      setError('Could not load this book. It may have been removed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAddToCart = () => {
    addToCart(book, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSubmitting(true);
    try {
      await api.post(`/reviews/book/${id}`, reviewForm);
      setReviewForm({ rating: 5, comment: '' });
      await loadData();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border brand-btn" role="status" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Book not found'}</div>
        <Link to="/" className="btn brand-btn text-white">
          Back to Browsing
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-md-4 mb-4">
          <img src={book.coverImage} alt={book.title} className="img-fluid rounded shadow-sm" />
        </div>
        <div className="col-md-8">
          <h2>{book.title}</h2>
          <p className="text-muted mb-1">by {book.author}</p>
          <span className="badge bg-secondary mb-2">{book.genre}</span>
          <div className="mb-2">
            <span className="rating-stars">{'★'.repeat(Math.round(book.rating))}</span>
            <span className="text-muted">{'★'.repeat(5 - Math.round(book.rating))}</span>
            <small className="text-muted ms-2">
              {book.rating.toFixed(1)} ({book.numReviews} reviews)
            </small>
          </div>
          <p>{book.description}</p>
          <h4 className="price-tag">${book.price.toFixed(2)}</h4>
          <p className="text-muted small">
            {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
          </p>

          {added && <div className="alert alert-success py-2">Added to cart!</div>}

          {book.stock > 0 && (
            <div className="d-flex align-items-center gap-2 mb-3">
              <input
                type="number"
                min="1"
                max={book.stock}
                className="form-control"
                style={{ width: 90 }}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(book.stock, Number(e.target.value))))}
              />
              <button className="btn brand-btn text-white" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      <hr className="my-4" />

      <h4>Customer Reviews</h4>
      {reviews.length === 0 ? (
        <p className="text-muted">No reviews yet. Be the first to review this book.</p>
      ) : (
        <ul className="list-group mb-4">
          {reviews.map((r) => (
            <li key={r._id} className="list-group-item">
              <div className="d-flex justify-content-between">
                <strong>{r.user?.name || 'Anonymous'}</strong>
                <span className="rating-stars">{'★'.repeat(r.rating)}</span>
              </div>
              {r.comment && <p className="mb-0 mt-1">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}

      {isAuthenticated ? (
        <div className="card p-3">
          <h6>Write a Review</h6>
          {reviewError && <div className="alert alert-danger py-2">{reviewError}</div>}
          <form onSubmit={handleReviewSubmit}>
            <div className="mb-2">
              <label className="form-label">Rating</label>
              <select
                className="form-select"
                style={{ width: 150 }}
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} star{r > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-2">
              <label className="form-label">Comment</label>
              <textarea
                className="form-control"
                rows="3"
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              />
            </div>
            <button type="submit" className="btn brand-btn text-white" disabled={reviewSubmitting}>
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      ) : (
        <p>
          <Link to="/login">Log in</Link> to write a review.
        </p>
      )}
    </div>
  );
};

export default BookDetails;
