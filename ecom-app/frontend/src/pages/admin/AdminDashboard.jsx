import { Link, Outlet, useLocation } from 'react-router-dom';

const TABS = [
  { path: '/admin', label: 'Overview', end: true },
  { path: '/admin/products', label: 'Products' },
  { path: '/admin/orders', label: 'Orders' },
];

export default function AdminDashboard() {
  const location = useLocation();
  return (
    <div className="max-w-6xl mx-auto px-4 py-8" data-testid="admin-dashboard-page">
      <h1 className="font-display text-2xl font-semibold mb-6">Admin Dashboard</h1>
      <div className="flex gap-2 border-b border-ink/10 mb-6">
        {TABS.map((tab) => {
          const active = tab.end ? location.pathname === tab.path : location.pathname.startsWith(tab.path);
          return (
            <Link
              key={tab.path}
              to={tab.path}
              data-testid={`admin-tab-${tab.label.toLowerCase()}`}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${active ? 'border-ember text-ember' : 'border-transparent text-ink/60 hover:text-ink'}`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      {location.pathname === '/admin' ? (
        <p className="text-sm text-ink/60" data-testid="admin-overview">
          Use the tabs above to manage products and orders. This admin area is a good surface for RestAssured
          role-based access tests (customer tokens should get a 403 here).
        </p>
      ) : (
        <Outlet />
      )}
    </div>
  );
}
