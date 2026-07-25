const Order = require('../models/Order');
const Book = require('../models/Book');

// @desc    Create a new order (checkout)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    // Validate quantities before changing stock. Client-provided prices/totals are never trusted.
    const quantitiesByBook = new Map();
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!item.book || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: 'Each order item must include a book and a whole quantity of at least 1' });
      }
      quantitiesByBook.set(item.book, (quantitiesByBook.get(item.book) || 0) + quantity);
    }

    // Re-validate books, prices, and stock server-side (never trust client totals).
    // Validate every item first so invalid orders cannot partially reduce inventory.
    let totalPrice = 0;
    const orderItems = [];

    const booksById = new Map();
    for (const [bookId, quantity] of quantitiesByBook) {
      const book = await Book.findById(bookId);
      if (!book) {
        return res.status(404).json({ message: `Book not found: ${bookId}` });
      }
      if (book.stock < quantity) {
        return res.status(400).json({ message: `Insufficient stock for "${book.title}"` });
      }
      booksById.set(bookId, book);
    }

    for (const [bookId, quantity] of quantitiesByBook) {
      const book = booksById.get(bookId);
      orderItems.push({
        book: book._id,
        title: book.title,
        price: book.price,
        quantity,
      });
      totalPrice += book.price * quantity;
      book.stock -= quantity;
      await book.save();
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      totalPrice,
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single order by ID (owner or admin only)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    order.status = req.body.status;
    if (req.body.status === 'Delivered') {
      order.isPaid = true;
      order.paidAt = new Date();
    }

    const updated = await order.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

module.exports = { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus };
