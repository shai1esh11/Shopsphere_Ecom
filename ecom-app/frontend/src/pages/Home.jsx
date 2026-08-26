import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/products?pageSize=16&sort=newest'), api.get('/products/categories')])
      .then(([p, c]) => {
        setProducts(p.data.items);
        setCategories(c.data.categories);
      })
      .finally(() => setLoading(false));
  }, []);

  const deals = products.filter((p) => p.originalPrice);

  return (
    <div data-testid="home-page">
      <section className="bg-gradient-to-br from-ink to-ink-soft text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="uppercase tracking-[0.2em] text-ember text-xs font-semibold mb-3">New this week</p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight mb-4">
              Everything you need, delivered to your door.
            </h1>
            <p className="text-white/70 mb-6 max-w-md">
              Browse thousands of products across electronics, home, fashion and more — with fast, reliable shipping.
            </p>
            <Link to="/search" data-testid="hero-shop-now" className="btn-primary inline-block">
              Shop now
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {products.slice(0, 4).map((p) => (
              <Link key={p.id} to={`/product/${p.slug}`} className="bg-white/10 rounded-lg overflow-hidden aspect-square hover:bg-white/20 transition-colors">
                <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="font-display text-xl font-semibold mb-4">Shop by category</h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/search?category=${c.slug}`}
              data-testid={`category-tile-${c.slug}`}
              className="shrink-0 bg-white border border-ink/10 rounded-lg px-5 py-4 text-sm font-medium hover:border-ember hover:text-ember transition-colors shadow-card"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {deals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="bg-ember text-white text-xs font-bold uppercase px-2 py-1 rounded-sm">Today's deals</span>
            <h2 className="font-display text-xl font-semibold">Save while stock lasts</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4" data-testid="deals-grid">
            {deals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 py-6">
        <h2 className="font-display text-xl font-semibold mb-4">Just added</h2>
        {loading ? (
          <p className="text-ink/50 text-sm" data-testid="loading-indicator">Loading products…</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4" data-testid="home-product-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
