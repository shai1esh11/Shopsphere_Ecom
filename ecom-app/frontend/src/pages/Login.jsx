import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16" data-testid="login-page">
      <div className="bg-white border border-ink/10 rounded-lg p-6 shadow-card">
        <h1 className="font-display text-2xl font-semibold mb-6 text-center">Sign in</h1>
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="login-form">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required data-testid="login-email-input" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required data-testid="login-password-input" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-ember text-sm" data-testid="login-error">{error}</p>}
          <button type="submit" disabled={loading} data-testid="login-submit-button" className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="text-xs text-ink/50 mt-4 text-center">
          Demo accounts: <span className="font-mono">customer@shopsphere.test</span> / <span className="font-mono">admin@shopsphere.test</span> — password <span className="font-mono">Password123!</span>
        </p>
        <p className="text-sm text-center mt-4">
          New here? <Link to="/signup" data-testid="go-to-signup-link" className="text-ember hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
