import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const Register: React.FC = () => {
  const { register, addOopLog } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [extra, setExtra] = useState(''); // Address for Customer, Department for Admin
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register(name, email, password, role, extra);
      setSuccess(true);
      addOopLog(`Auth: User ${name} successfully registered as ${role}.`);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
      addOopLog(`Auth Error: Failed to register user ${email}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>OOP INHERITANCE DEMO</h4>
          <p>Register triggers instantiation of User subclasses: Customer (requires Address) and Admin (requires Department).</p>
        </div>
        <div className="pattern-badge">Subclassing & Polymorphism</div>
      </div>

      <div className="auth-wrapper" style={{ marginTop: '2rem' }}>
        <div className="auth-header">
          <h2>Create Account</h2>
          <p>Join QuickBite today</p>
        </div>

        {error && (
          <div style={{ color: 'var(--error)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.8rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', fontWeight: 600, fontSize: '0.9rem', border: '1px solid rgba(239,68,68,0.2)' }}>
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div style={{ color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)', padding: '0.8rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', fontWeight: 600, fontSize: '0.9rem', border: '1px solid rgba(16,185,129,0.2)' }}>
            🎉 Registration successful! Redirecting to login...
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              className="form-control"
              placeholder="Alex Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="alex@example.com"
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

          <div className="form-group">
            <label htmlFor="role">Account Role</label>
            <select
              id="role"
              className="form-control select-control"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setExtra('');
              }}
            >
              <option value="CUSTOMER">Customer (Order Food)</option>
              <option value="ADMIN">Admin (Manage Menus)</option>
            </select>
          </div>

          {role === 'CUSTOMER' ? (
            <div className="form-group">
              <label htmlFor="extra">Delivery Address</label>
              <input
                type="text"
                id="extra"
                className="form-control"
                placeholder="123 Maple Dr, City Center"
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                required
              />
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="extra">Department</label>
              <input
                type="text"
                id="extra"
                className="form-control"
                placeholder="Logistics / Menu Management"
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="auth-btn" disabled={loading || success}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </div>
    </div>
  );
};
