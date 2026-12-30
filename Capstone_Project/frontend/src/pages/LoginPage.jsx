import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { api } from '../api';
import { useShop } from '../context/ShopContext';

export default function LoginPage() {
  const { loginSuccess, notify } = useShop();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.login({ email, password });
      await loginSuccess(data.token, data.user);
      notify(`Welcome back, ${data.user.name}!`, 'success');
      navigate(data.user.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card" style={{ padding: 28 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>Sign In to ShopNova</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Access your cart, wishlist, orders, and tracking</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-control" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-control" required placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            <LogIn size={18} /> {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p style={{ marginTop: 18, color: '#64748b', fontSize: '0.9rem', textAlign: 'center' }}>Create an account to sign in. Administrator access is provisioned on the server.</p>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.9rem', color: '#64748b' }}>
          New to ShopNova? <Link to="/register" style={{ color: '#2874f0', fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
