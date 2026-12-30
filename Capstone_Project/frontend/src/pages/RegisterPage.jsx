import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { api } from '../api';
import { useShop } from '../context/ShopContext';

export default function RegisterPage() {
  const { loginSuccess, notify } = useShop();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', city: '', state: '', pincode: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.register(form);
      await loginSuccess(data.token, data.user);
      notify('Account created successfully!', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap" style={{ maxWidth: 560 }}>
      <div className="card" style={{ padding: 28 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 4 }}>Create Your Account</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Join ShopNova for fast checkout & order tracking</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input name="name" className="form-control" required placeholder="e.g. Priya Nair" value={form.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input name="phone" className="form-control" placeholder="10-digit mobile" value={form.phone} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email Address *</label>
              <input type="email" name="email" className="form-control" required placeholder="priya@example.com" value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Password (min 6 chars) *</label>
              <input type="password" name="password" className="form-control" minLength={6} required placeholder="Create password" value={form.password} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Default Street Address</label>
            <input name="address" className="form-control" placeholder="House / Flat, Street, Landmark" value={form.address} onChange={handleChange} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City</label>
              <input name="city" className="form-control" placeholder="City" value={form.city} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>State</label>
              <input name="state" className="form-control" placeholder="State" value={form.state} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Pincode</label>
            <input name="pincode" className="form-control" placeholder="6-digit pincode" value={form.pincode} onChange={handleChange} />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            <UserPlus size={18} /> {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.9rem', color: '#64748b' }}>
          Already have an account? <Link to="/login" style={{ color: '#2874f0', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
