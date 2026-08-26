import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrders() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  function load() {
    api.get('/admin/orders', { params: statusFilter ? { status: statusFilter } : {} }).then(({ data }) => setItems(data.items));
  }

  useEffect(load, [statusFilter]);

  async function updateStatus(id, status) {
    await api.patch(`/admin/orders/${id}/status`, { status });
    load();
  }

  return (
    <div data-testid="admin-orders-page">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold">Orders ({items.length})</h2>
        <select
          data-testid="admin-order-status-filter"
          className="input w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white border border-ink/10 rounded-lg overflow-hidden">
        <table className="w-full text-sm" data-testid="admin-orders-table">
          <thead className="bg-paper text-left text-xs uppercase text-ink/50">
            <tr>
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((o) => (
              <tr key={o.id} className="border-t border-ink/10" data-testid="admin-order-row" data-order-id={o.id}>
                <td className="p-3 font-mono">{o.orderNumber}</td>
                <td className="p-3">{o.user?.firstName} {o.user?.lastName}</td>
                <td className="p-3 font-mono">${Number(o.total).toFixed(2)}</td>
                <td className="p-3">
                  <select
                    data-testid="admin-order-status-select"
                    className="input w-auto py-1"
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
