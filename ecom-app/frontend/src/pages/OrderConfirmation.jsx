import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order));
  }, [id]);

  if (!order) return <p className="max-w-3xl mx-auto px-4 py-10 text-ink/50" data-testid="loading-indicator">Loading order…</p>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 text-center" data-testid="order-confirmation-page">
      <div className="text-5xl mb-4" aria-hidden="true">✅</div>
      <h1 className="font-display text-2xl font-semibold mb-2">Thanks for your order!</h1>
      <p className="text-ink/60 mb-6">
        Order <span className="font-mono font-semibold" data-testid="order-number">{order.orderNumber}</span> has been placed.
      </p>

      <div className="bg-white border border-ink/10 rounded-lg p-6 text-left space-y-3" data-testid="order-summary-card">
        <ul className="space-y-2">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between text-sm" data-testid="confirmation-order-item">
              <span>{item.titleSnapshot} × {item.quantity}</span>
              <span className="font-mono">${(item.priceSnapshot * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-ink/10 pt-3 flex justify-between font-semibold">
          <span>Total</span>
          <span className="font-mono" data-testid="confirmation-total">${Number(order.total).toFixed(2)}</span>
        </div>
      </div>

      <div className="flex justify-center gap-3 mt-6">
        <Link to="/orders" data-testid="view-orders-link" className="btn-secondary">View your orders</Link>
        <Link to="/search" data-testid="continue-shopping-link" className="btn-primary">Continue shopping</Link>
      </div>
    </div>
  );
}
