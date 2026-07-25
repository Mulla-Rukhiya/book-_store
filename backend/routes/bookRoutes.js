const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  getGenres,
  createBook,
  updateBook,
  deleteBook,
} = require('../controllers/bookController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getBooks);
router.get('/genres', getGenres);
router.get('/:id', getBookById);

router.post('/', protect, adminOnly, createBook);
router.put('/:id', protect, adminOnly, updateBook);
router.delete('/:id', protect, adminOnly, deleteBook);

module.exports = router;
