import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4>Your cart is empty</h4>
        <Link to="/" className="btn brand-btn text-white mt-3">
          Browse Books
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const orderItems = items.map((i) => ({ book: i.book._id, quantity: i.quantity }));
      const { data } = await api.post('/orders', {
        items: orderItems,
        shippingAddress: form,
        paymentMethod,
      });
      clearCart();
      navigate(`/orders/${data._id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4">Checkout</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row">
        <div className="col-md-7">
          <div className="card p-3 mb-3">
            <h6>Shipping Address</h6>
            <form onSubmit={handleSubmit} id="checkoutForm">
              <div className="mb-2">
                <label className="form-label">Full Name</label>
                <input
                  className="form-control"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>
              <div className="mb-2">
                <label className="form-label">Address</label>
                <input
                  className="form-control"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="row">
                <div className="col-md-6 mb-2">
                  <label className="form-label">City</label>
                  <input
                    className="form-control"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <label className="form-label">Postal Code</label>
                  <input
                    className="form-control"
                    required
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Country</label>
                <input
                  className="form-control"
                  required
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                />
              </div>
              <label className="form-label">Payment Method</label>
              <select
                className="form-select mb-3"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option>Cash on Delivery</option>
                <option>Credit / Debit Card</option>
                <option>UPI</option>
              </select>
            </form>
          </div>
        </div>
        <div className="col-md-5">
          <div className="card p-3">
            <h6>Order Summary</h6>
            <ul className="list-group list-group-flush mb-2">
              {items.map(({ book, quantity }) => (
                <li key={book._id} className="list-group-item d-flex justify-content-between px-0">
                  <span>
                    {book.title} × {quantity}
                  </span>
                  <span>${(book.price * quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-between mb-3">
              <strong>Total</strong>
              <strong className="price-tag">${totalPrice.toFixed(2)}</strong>
            </div>
            <button type="submit" form="checkoutForm" className="btn brand-btn text-white w-100" disabled={submitting}>
              {submitting ? 'Placing order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
