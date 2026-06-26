import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const Login: React.FC = () => {
  const { login, addOopLog } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      addOopLog("Auth: JWT Login credentials validated. Directing user to homepage.");
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
      addOopLog(`Auth Error: Failed validation attempt for ${email}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>SOLID & OOP DEMO</h4>
          <p>Login triggers User factory logic on backend, returning polymorphic Customer or Admin instances.</p>
        </div>
        <div className="pattern-badge">Inheritance & Encapsulation</div>
      </div>

      <div className="auth-wrapper">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Sign in to your QuickBite account</p>
        </div>

        {error && (
          <div style={{ color: 'var(--error)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.8rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', fontWeight: 600, fontSize: '0.9rem', border: '1px solid rgba(239,68,68,0.2)' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="customer@quickbite.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>

        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <strong>💡 Quick Login Credentials:</strong>
          <ul style={{ paddingLeft: '1.2rem', marginTop: '0.4rem' }}>
            <li>Customer: <code>customer@quickbite.com</code> / <code>password123</code></li>
            <li>Admin: <code>admin@quickbite.com</code> / <code>password123</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
};
