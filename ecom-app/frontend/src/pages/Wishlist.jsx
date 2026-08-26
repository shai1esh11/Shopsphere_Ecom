import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import PriceTag from '../components/PriceTag.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Wishlist() {
  const [items, setItems] = useState(null);
  const { addToCart } = useCart();

  function load() {
    api.get('/wishlist').then(({ data }) => setItems(data.items));
  }

  useEffect(load, []);

  async function remove(itemId) {
    await api.delete(`/wishlist/${itemId}`);
    load();
  }

  if (items === null) return <p className="max-w-5xl mx-auto px-4 py-10 text-ink/50" data-testid="loading-indicator">Loading wishlist…</p>;

  if (items.length === 0) {
    return (
      <EmptyState
        icon="❤️"
        title="Your wishlist is empty"
        message="Save items you love here so you can find them easily later."
        action={<Link to="/search" data-testid="continue-shopping-link" className="btn-primary">Browse products</Link>}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8" data-testid="wishlist-page">
      <h1 className="font-display text-2xl font-semibold mb-6">Your Wishlist</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white border border-ink/10 rounded-lg p-3" data-testid="wishlist-item">
            <Link to={`/product/${item.product.slug}`}>
              <img src={item.product.imageUrl} alt={item.product.title} className="w-full aspect-square object-cover rounded-md mb-2" />
              <p className="text-sm font-medium line-clamp-2 mb-1">{item.product.title}</p>
              <PriceTag price={item.product.price} originalPrice={item.product.originalPrice} />
            </Link>
            <div className="flex gap-2 mt-2">
              <button onClick={() => addToCart(item.product.id, 1)} data-testid="wishlist-add-to-cart" className="btn-secondary text-xs flex-1 py-1.5">
                Add to cart
              </button>
              <button onClick={() => remove(item.id)} data-testid="wishlist-remove" className="text-xs text-ember hover:underline">
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
