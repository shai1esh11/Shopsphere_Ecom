import { useAuth } from '../context/AuthContext.jsx';

export default function Account() {
  const { user } = useAuth();
  return (
    <div className="max-w-2xl mx-auto px-4 py-8" data-testid="account-page">
      <h1 className="font-display text-2xl font-semibold mb-6">Your Account</h1>
      <div className="bg-white border border-ink/10 rounded-lg p-6 space-y-3">
        <div>
          <span className="label">Name</span>
          <p data-testid="account-name">{user.firstName} {user.lastName}</p>
        </div>
        <div>
          <span className="label">Email</span>
          <p data-testid="account-email">{user.email}</p>
        </div>
        <div>
          <span className="label">Account type</span>
          <p data-testid="account-role">{user.role === 'ADMIN' ? 'Administrator' : 'Customer'}</p>
        </div>
      </div>
    </div>
  );
}
