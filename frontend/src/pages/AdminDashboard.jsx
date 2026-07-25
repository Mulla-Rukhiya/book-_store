import React, { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

const emptyBook = {
  title: '',
  author: '',
  genre: '',
  description: '',
  price: '',
  stock: '',
  coverImage: '',
  isbn: '',
};

const statusOptions = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const AdminDashboard = () => {
  const [tab, setTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [form, setForm] = useState(emptyBook);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadBooks = useCallback(async () => {
    const { data } = await api.get('/books', { params: { limit: 50 } });
    setBooks(data.books);
  }, []);

  const loadOrders = useCallback(async () => {
    const { data } = await api.get('/orders');
    setOrders(data);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([loadBooks(), loadOrders()]);
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to load dashboard data' });
    } finally {
      setLoading(false);
    }
  }, [loadBooks, loadOrders]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const resetForm = () => {
    setForm(emptyBook);
    setEditingId(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editingId) {
        await api.put(`/books/${editingId}`, payload);
        setMessage({ type: 'success', text: 'Book updated successfully' });
      } else {
        await api.post('/books', payload);
        setMessage({ type: 'success', text: 'Book added successfully' });
      }
      resetForm();
      await loadBooks();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (book) => {
    setForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      description: book.description || '',
      price: book.price,
      stock: book.stock,
      coverImage: book.coverImage || '',
      isbn: book.isbn || '',
    });
    setEditingId(book._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (bookId) => {
    if (!window.confirm('Delete this book permanently?')) return;
    try {
      await api.delete(`/books/${bookId}`);
      await loadBooks();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to delete book' });
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      await loadOrders();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to update order status' });
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border brand-btn" role="status" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h3 className="mb-4">Admin Dashboard</h3>

      {message.text && (
        <div className={`alert alert-${message.type}`} onClick={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </div>
      )}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')}>
            Manage Books
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
            Manage Orders
          </button>
        </li>
      </ul>

      {tab === 'books' && (
        <>
          <div className="card p-3 mb-4">
            <h6>{editingId ? 'Edit Book' : 'Add New Book'}</h6>
            <form onSubmit={handleFormSubmit}>
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="Title"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="Author"
                    required
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="Genre"
                    required
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    placeholder="Price"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    placeholder="Stock"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    className="form-control"
                    placeholder="ISBN"
                    value={form.isbn}
                    onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    className="form-control"
                    placeholder="Cover Image URL"
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <textarea
                    className="form-control"
                    placeholder="Description"
                    rows="2"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="mt-3 d-flex gap-2">
                <button type="submit" className="btn brand-btn text-white" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Book' : 'Add Book'}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Genre</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book._id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.genre}</td>
                    <td>${book.price.toFixed(2)}</td>
                    <td>{book.stock}</td>
                    <td>{book.rating.toFixed(1)} ({book.numReviews})</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(book)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(book._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order._id.slice(-8).toUpperCase()}</td>
                  <td>
                    {order.user?.name}
                    <div className="text-muted small">{order.user?.email}</div>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>${order.totalPrice.toFixed(2)}</td>
                  <td style={{ minWidth: 160 }}>
                    <select
                      className="form-select form-select-sm"
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
