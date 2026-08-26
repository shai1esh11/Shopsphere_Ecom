import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import EmptyState from '../components/EmptyState.jsx';

const STATUS_COLORS = {
  PENDING: 'bg-gold/20 text-gold',
  PAID: 'bg-teal-light text-teal',
  SHIPPED: 'bg-teal-light text-teal',
  DELIVERED: 'bg-teal-light text-teal',
  CANCELLED: 'bg-ember-light text-ember',
};

export default function OrderHistory() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data.orders));
  }, []);

  if (orders === null) return <p className="max-w-5xl mx-auto px-4 py-10 text-ink/50" data-testid="loading-indicator">Loading orders…</p>;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon="📦"
        title="No orders yet"
        message="When you place an order, it will show up here."
        action={<Link to="/search" data-testid="continue-shopping-link" className="btn-primary">Start shopping</Link>}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8" data-testid="order-history-page">
      <h1 className="font-display text-2xl font-semibold mb-6">Your Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white border border-ink/10 rounded-lg p-4" data-testid="order-history-item" data-order-id={order.id}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-sm text-ink/60">
              <span>Order # <span className="font-mono text-ink" data-testid="order-history-number">{order.orderNumber}</span></span>
              <span>Placed {new Date(order.createdAt).toLocaleDateString()}</span>
              <span className={`px-2 py-1 rounded text-xs font-semibold ${STATUS_COLORS[order.status]}`} data-testid="order-status-badge">
                {order.status}
              </span>
              <span className="font-mono font-semibold text-ink" data-testid="order-history-total">${Number(order.total).toFixed(2)}</span>
            </div>
            <ul className="text-sm text-ink/70 space-y-1">
              {order.items.map((item) => (
                <li key={item.id}>{item.titleSnapshot} × {item.quantity}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
