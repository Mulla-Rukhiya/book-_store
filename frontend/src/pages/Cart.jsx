import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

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

  return (
    <div className="container py-4">
      <h3 className="mb-4">Your Shopping Cart</h3>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Book</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(({ book, quantity }) => (
              <tr key={book._id}>
                <td className="d-flex align-items-center gap-2">
                  <img src={book.coverImage} alt={book.title} style={{ width: 50, height: 70, objectFit: 'cover' }} />
                  <div>
                    <div className="fw-semibold">{book.title}</div>
                    <div className="text-muted small">{book.author}</div>
                  </div>
                </td>
                <td>${book.price.toFixed(2)}</td>
                <td style={{ width: 110 }}>
                  <input
                    type="number"
                    min="1"
                    max={book.stock}
                    className="form-control"
                    value={quantity}
                    onChange={(e) => updateQuantity(book._id, Number(e.target.value))}
                  />
                </td>
                <td>${(book.price * quantity).toFixed(2)}</td>
                <td>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => removeFromCart(book._id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end">
        <div className="card p-3" style={{ minWidth: 280 }}>
          <div className="d-flex justify-content-between mb-2">
            <span>Total:</span>
            <strong className="price-tag">${totalPrice.toFixed(2)}</strong>
          </div>
          <button className="btn brand-btn text-white" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
