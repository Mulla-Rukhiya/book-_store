import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import api from '../services/api';

const statusSteps = ['Pending', 'Processing', 'Shipped', 'Delivered'];

const statusBadge = (status) => {
  const map = {
    Pending: 'secondary',
    Processing: 'info',
    Shipped: 'primary',
    Delivered: 'success',
    Cancelled: 'danger',
  };
  return map[status] || 'secondary';
};

// Order detail view with a simple status tracker
const OrderDetail = ({ order }) => {
  const stepIndex = statusSteps.indexOf(order.status);
  return (
    <div className="card p-3 mb-4">
      <div className="d-flex justify-content-between align-items-start flex-wrap">
        <div>
          <h5>Order #{order._id.slice(-8).toUpperCase()}</h5>
          <p className="text-muted small mb-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`badge bg-${statusBadge(order.status)} fs-6`}>{order.status}</span>
      </div>

      {order.status !== 'Cancelled' && (
        <div className="d-flex justify-content-between my-4">
          {statusSteps.map((step, idx) => (
            <div key={step} className="text-center flex-fill">
              <div
                className={`rounded-circle mx-auto mb-1 d-flex align-items-center justify-content-center ${
                  idx <= stepIndex ? 'brand-btn text-white' : 'bg-light border'
                }`}
                style={{ width: 32, height: 32 }}
              >
                {idx + 1}
              </div>
              <small>{step}</small>
            </div>
          ))}
        </div>
      )}

      <hr />
      <h6>Items</h6>
      <ul className="list-group list-group-flush mb-3">
        {order.items.map((item) => (
          <li key={item.book} className="list-group-item d-flex justify-content-between px-0">
            <span>
              {item.title} × {item.quantity}
            </span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <div className="d-flex justify-content-between mb-3">
        <strong>Total</strong>
        <strong className="price-tag">${order.totalPrice.toFixed(2)}</strong>
      </div>

      <h6>Shipping To</h6>
      <p className="mb-0">
        {order.shippingAddress.fullName}
        <br />
        {order.shippingAddress.address}, {order.shippingAddress.city}
        <br />
        {order.shippingAddress.postalCode}, {order.shippingAddress.country}
      </p>
      <p className="text-muted small mt-2 mb-0">Payment method: {order.paymentMethod}</p>
    </div>
  );
};

// List of all orders for the logged-in user
const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border brand-btn" role="status" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4>You haven't placed any orders yet</h4>
        <Link to="/" className="btn brand-btn text-white mt-3">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h3 className="mb-4">My Orders</h3>
      <div className="list-group">
        {orders.map((order) => (
          <Link
            key={order._id}
            to={`/orders/${order._id}`}
            className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
          >
            <div>
              <div className="fw-semibold">Order #{order._id.slice(-8).toUpperCase()}</div>
              <div className="text-muted small">{new Date(order.createdAt).toLocaleDateString()}</div>
            </div>
            <div className="text-end">
              <div className="price-tag">${order.totalPrice.toFixed(2)}</div>
              <span className={`badge bg-${statusBadge(order.status)}`}>{order.status}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

// Single order view - used when navigated to /orders/:id
const OrderPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch(() => setError('Order not found or you do not have access to it.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border brand-btn" role="status" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {location.state?.justPlaced && (
        <div className="alert alert-success">Your order has been placed successfully!</div>
      )}
      <OrderDetail order={order} />
      <Link to="/orders" className="btn btn-outline-secondary">
        Back to My Orders
      </Link>
    </div>
  );
};

export { OrdersList, OrderPage };
