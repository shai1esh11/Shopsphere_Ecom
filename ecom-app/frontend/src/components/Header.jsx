import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Home & Kitchen', slug: 'home-kitchen' },
  { name: 'Books', slug: 'books' },
  { name: 'Fashion', slug: 'fashion' },
  { name: 'Sports & Outdoors', slug: 'sports-outdoors' },
  { name: 'Beauty & Personal Care', slug: 'beauty-personal-care' },
  { name: 'Toys & Games', slug: 'toys-games' },
];

export default function Header() {
  const [query, setQuery] = useState('');
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink text-white">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-6">
          <Link to="/" data-testid="logo-link" className="font-display text-2xl font-semibold tracking-tight shrink-0">
            Shop<span className="text-ember">Sphere</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 flex" role="search" data-testid="search-form">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands and categories"
              data-testid="search-input"
              className="flex-1 rounded-l-md px-4 py-2 text-ink text-sm outline-none"
            />
            <button
              type="submit"
              data-testid="search-submit"
              className="bg-ember hover:bg-ember-dark px-4 rounded-r-md flex items-center justify-center transition-colors"
              aria-label="Search"
            >
              🔍
            </button>
          </form>

          <nav className="flex items-center gap-5 text-sm shrink-0">
            {user ? (
              <div className="relative group">
                <button data-testid="account-menu-button" className="flex flex-col leading-tight text-left">
                  <span className="text-[11px] text-white/60">Hello, {user.firstName}</span>
                  <span className="font-semibold">Account &amp; Lists ▾</span>
                </button>
                <div className="absolute right-0 top-full mt-1 hidden group-hover:block bg-white text-ink rounded-md shadow-card-hover border border-ink/10 w-52 py-2 z-50">
                  <Link to="/account" data-testid="nav-account" className="block px-4 py-2 text-sm hover:bg-paper">Your Account</Link>
                  <Link to="/orders" data-testid="nav-orders" className="block px-4 py-2 text-sm hover:bg-paper">Your Orders</Link>
                  <Link to="/wishlist" data-testid="nav-wishlist" className="block px-4 py-2 text-sm hover:bg-paper">Your Wishlist</Link>
                  {user.role === 'ADMIN' && (
                    <Link to="/admin" data-testid="nav-admin" className="block px-4 py-2 text-sm hover:bg-paper">Admin Dashboard</Link>
                  )}
                  <button onClick={logout} data-testid="logout-button" className="w-full text-left px-4 py-2 text-sm hover:bg-paper border-t border-ink/10 mt-1">
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" data-testid="nav-login" className="flex flex-col leading-tight">
                <span className="text-[11px] text-white/60">Hello, sign in</span>
                <span className="font-semibold">Account &amp; Lists</span>
              </Link>
            )}

            <Link to="/orders" data-testid="nav-returns-orders" className="hidden sm:flex flex-col leading-tight">
              <span className="text-[11px] text-white/60">Returns</span>
              <span className="font-semibold">&amp; Orders</span>
            </Link>

            <Link to="/cart" data-testid="cart-link" className="flex items-center gap-1.5 relative">
              <span className="text-2xl">🛒</span>
              <span data-testid="cart-count" className="absolute -top-2 -right-2 bg-ember text-white text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cart.itemCount}
              </span>
              <span className="font-semibold hidden md:inline">Cart</span>
            </Link>
          </nav>
        </div>
      </div>

      <div className="bg-ink-light text-white/90 text-sm">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-5 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to={`/search?category=${c.slug}`}
              data-testid={`nav-category-${c.slug}`}
              className="whitespace-nowrap hover:text-ember transition-colors"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
