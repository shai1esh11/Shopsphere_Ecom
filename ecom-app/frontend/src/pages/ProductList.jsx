import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ items: [], pagination: { total: 0 } });
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'relevance';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    setLoading(true);
    const params = { q, category, sort, minPrice, maxPrice, pageSize: 24 };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    api
      .get('/products', { params })
      .then(({ data }) => setResult(data))
      .finally(() => setLoading(false));
  }, [q, category, sort, minPrice, maxPrice]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" data-testid="search-results-page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-xl font-semibold" data-testid="search-results-heading">
          {q ? `Results for "${q}"` : category ? `Category: ${category.replace('-', ' ')}` : 'All products'}
          <span className="text-ink/40 font-body text-sm font-normal ml-2" data-testid="results-count">
            {result.pagination?.total ?? 0} results
          </span>
        </h1>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-sm text-ink/60">Sort by</label>
          <select
            id="sort-select"
            data-testid="sort-select"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input w-auto"
          >
            <option value="relevance">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Avg. Customer Rating</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8">
        <aside className="space-y-4" data-testid="filters-panel">
          <div>
            <h3 className="text-sm font-semibold mb-2">Price range</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                data-testid="min-price-input"
                defaultValue={minPrice}
                onBlur={(e) => updateParam('minPrice', e.target.value)}
                className="input"
              />
              <span className="text-ink/40">–</span>
              <input
                type="number"
                placeholder="Max"
                data-testid="max-price-input"
                defaultValue={maxPrice}
                onBlur={(e) => updateParam('maxPrice', e.target.value)}
                className="input"
              />
            </div>
          </div>
          {(minPrice || maxPrice || category || q) && (
            <button
              data-testid="clear-filters-button"
              onClick={() => setSearchParams({})}
              className="text-sm text-ember hover:underline"
            >
              Clear all filters
            </button>
          )}
        </aside>

        <div>
          {loading ? (
            <p className="text-ink/50 text-sm" data-testid="loading-indicator">Loading products…</p>
          ) : result.items.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No products found"
              message="Try adjusting your search or filters to find what you're looking for."
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" data-testid="product-grid">
              {result.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
