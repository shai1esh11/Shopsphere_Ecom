import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Signup() {
  const { signup, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await signup(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account');
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-16" data-testid="signup-page">
      <div className="bg-white border border-ink/10 rounded-lg p-6 shadow-card">
        <h1 className="font-display text-2xl font-semibold mb-6 text-center">Create account</h1>
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="signup-form">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="firstName">First name</label>
              <input id="firstName" required data-testid="signup-firstname-input" className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="lastName">Last name</label>
              <input id="lastName" required data-testid="signup-lastname-input" className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required data-testid="signup-email-input" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={6} data-testid="signup-password-input" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {error && <p className="text-ember text-sm" data-testid="signup-error">{error}</p>}
          <button type="submit" disabled={loading} data-testid="signup-submit-button" className="btn-primary w-full">
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="text-sm text-center mt-4">
          Already have an account? <Link to="/login" data-testid="go-to-login-link" className="text-ember hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
