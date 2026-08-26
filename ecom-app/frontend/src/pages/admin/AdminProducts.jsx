import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const emptyForm = { title: '', description: '', brand: '', price: '', stock: '', imageUrl: '', categoryId: '' };

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  function load() {
    api.get('/admin/products?pageSize=50').then(({ data }) => setItems(data.items));
  }

  useEffect(() => {
    load();
    api.get('/products/categories').then(({ data }) => setCategories(data.categories));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    if (editingId) {
      await api.patch(`/admin/products/${editingId}`, payload);
    } else {
      await api.post('/admin/products', payload);
    }
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    load();
  }

  function startEdit(product) {
    setForm({
      title: product.title,
      description: product.description,
      brand: product.brand,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
      categoryId: product.categoryId,
    });
    setEditingId(product.id);
    setShowForm(true);
  }

  async function handleDeactivate(id) {
    await api.delete(`/admin/products/${id}`);
    load();
  }

  return (
    <div data-testid="admin-products-page">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold">Products ({items.length})</h2>
        <button
          onClick={() => { setForm(emptyForm); setEditingId(null); setShowForm((s) => !s); }}
          data-testid="admin-toggle-product-form"
          className="btn-primary text-sm"
        >
          {showForm ? 'Cancel' : '+ New product'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-ink/10 rounded-lg p-4 mb-6 grid grid-cols-2 gap-3" data-testid="admin-product-form">
          <div className="col-span-2">
            <label className="label" htmlFor="p-title">Title</label>
            <input id="p-title" required className="input" data-testid="admin-product-title-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="label" htmlFor="p-desc">Description</label>
            <textarea id="p-desc" required rows={2} className="input" data-testid="admin-product-description-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="p-brand">Brand</label>
            <input id="p-brand" required className="input" data-testid="admin-product-brand-input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="p-category">Category</label>
            <select id="p-category" required className="input" data-testid="admin-product-category-select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Select…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="p-price">Price</label>
            <input id="p-price" type="number" step="0.01" required className="input" data-testid="admin-product-price-input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="p-stock">Stock</label>
            <input id="p-stock" type="number" required className="input" data-testid="admin-product-stock-input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="label" htmlFor="p-image">Image URL</label>
            <input id="p-image" required className="input" data-testid="admin-product-image-input" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
          <button type="submit" data-testid="admin-product-submit-button" className="btn-primary col-span-2 w-fit">
            {editingId ? 'Save changes' : 'Create product'}
          </button>
        </form>
      )}

      <div className="bg-white border border-ink/10 rounded-lg overflow-hidden">
        <table className="w-full text-sm" data-testid="admin-products-table">
          <thead className="bg-paper text-left text-xs uppercase text-ink/50">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-t border-ink/10" data-testid="admin-product-row" data-product-id={p.id}>
                <td className="p-3">{p.title}</td>
                <td className="p-3 font-mono">${Number(p.price).toFixed(2)}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3">{p.isActive ? 'Active' : 'Inactive'}</td>
                <td className="p-3 flex gap-3">
                  <button onClick={() => startEdit(p)} data-testid="admin-product-edit-button" className="text-ember hover:underline">Edit</button>
                  <button onClick={() => handleDeactivate(p.id)} data-testid="admin-product-deactivate-button" className="text-ink/50 hover:underline">Deactivate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
