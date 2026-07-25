const Review = require('../models/Review');
const Book = require('../models/Book');

// Recalculates and saves a book's average rating and review count
const recalculateBookRating = async (bookId) => {
  const reviews = await Review.find({ book: bookId });
  const numReviews = reviews.length;
  const rating = numReviews > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / numReviews : 0;

  await Book.findByIdAndUpdate(bookId, {
    rating: Math.round(rating * 10) / 10,
    numReviews,
  });
};

// @desc    Get all reviews for a book
// @route   GET /api/reviews/book/:bookId
// @access  Public
const getReviewsForBook = async (req, res, next) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
};

// @desc    Create a review for a book
// @route   POST /api/reviews/book/:bookId
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const { bookId } = req.params;

    if (!rating) {
      return res.status(400).json({ message: 'Rating is required' });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const alreadyReviewed = await Review.findOne({ user: req.user._id, book: bookId });
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this book' });
    }

    const review = await Review.create({
      user: req.user._id,
      book: bookId,
      rating,
      comment,
    });

    await recalculateBookRating(bookId);

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a review (owner or admin)
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    const isOwner = review.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    const bookId = review.book;
    await review.deleteOne();
    await recalculateBookRating(bookId);

    res.json({ message: 'Review removed' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getReviewsForBook, createReview, deleteReview };
