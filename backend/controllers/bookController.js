const Book = require('../models/Book');

// @desc    Get all books with search, filter, sort, and pagination
// @route   GET /api/books
// @access  Public
// Query params: keyword, genre, author, minPrice, maxPrice, minRating, sort, page, limit
const getBooks = async (req, res, next) => {
  try {
    const { keyword, genre, author, minPrice, maxPrice, minRating, sort } = req.query;

    const filter = {};

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { author: { $regex: keyword, $options: 'i' } },
        { genre: { $regex: keyword, $options: 'i' } },
      ];
    }
    if (genre) filter.genre = { $regex: `^${genre}$`, $options: 'i' };
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);
    const skip = (page - 1) * limit;

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'rating_desc') sortOption = { rating: -1 };
    if (sort === 'title_asc') sortOption = { title: 1 };

    const [books, total] = await Promise.all([
      Book.find(filter).sort(sortOption).skip(skip).limit(limit),
      Book.countDocuments(filter),
    ]);

    res.json({
      books,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    next(err);
  }
};

// @desc    Get distinct genres (for filter dropdown)
// @route   GET /api/books/genres
// @access  Public
const getGenres = async (req, res, next) => {
  try {
    const genres = await Book.distinct('genre');
    res.json(genres);
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new book
// @route   POST /api/books
// @access  Private/Admin
const createBook = async (req, res, next) => {
  try {
    const { title, author, genre, description, price, stock, coverImage, isbn } = req.body;

    if (!title || !author || !genre || price === undefined) {
      return res.status(400).json({ message: 'title, author, genre, and price are required' });
    }

    const book = await Book.create({
      title,
      author,
      genre,
      description,
      price,
      stock: stock ?? 0,
      coverImage,
      isbn,
      createdBy: req.user._id,
    });

    res.status(201).json(book);
  } catch (err) {
    next(err);
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const fields = ['title', 'author', 'genre', 'description', 'price', 'stock', 'coverImage', 'isbn'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) book[field] = req.body[field];
    });

    const updated = await book.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    await book.deleteOne();
    res.json({ message: 'Book removed successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getBooks, getBookById, getGenres, createBook, updateBook, deleteBook };
