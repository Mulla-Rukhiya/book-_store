const express = require('express');
const router = express.Router();
const { getReviewsForBook, createReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.get('/book/:bookId', getReviewsForBook);
router.post('/book/:bookId', protect, createReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
