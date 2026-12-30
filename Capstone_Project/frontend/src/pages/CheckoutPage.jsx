import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { formatINR } from '../api';
import { useShop } from '../context/ShopContext';

export default function CheckoutPage() {
  const { user, cart, checkoutDraft, setCheckoutDraft } = useShop();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shippingName: checkoutDraft?.shippingName || user?.name || '',
    shippingPhone: checkoutDraft?.shippingPhone || user?.phone || '',
    shippingAddress: checkoutDraft?.shippingAddress || user?.address || '',
    shippingCity: checkoutDraft?.shippingCity || user?.city || '',
    shippingState: checkoutDraft?.shippingState || user?.state || '',
    shippingPincode: checkoutDraft?.shippingPincode || user?.pincode || '',
  });

  useEffect(() => {
    if (user && !form.shippingName) {
      setForm({
        shippingName: user.name || '',
        shippingPhone: user.phone || '',
        shippingAddress: user.address || '',
        shippingCity: user.city || '',
        shippingState: user.state || '',
        shippingPincode: user.pincode || '',
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Please login to proceed to checkout</h2>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: 14 }}>Login</Link>
        </div>
      </div>
    );
  }

  const items = cart?.items || [];
  if (items.length === 0) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Your cart is empty</h2>
          <p style={{ color: '#64748b', margin: '8px 0 16px' }}>Add items to your cart before checking out.</p>
          <Link to="/products" className="btn btn-primary">Shop Now</Link>
        </div>
      </div>
    );
  }

  const handleContinue = (e) => {
    e.preventDefault();
    setCheckoutDraft({
      ...form,
      idempotencyKey: `CHK-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    });
    navigate('/payment');
  };

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: 18 }}>Checkout — Delivery Details</h1>

      <div className="split-layout">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: '#2874f0' }}>
            <MapPin size={20} />
            <h3>Shipping Address</h3>
          </div>

          <form onSubmit={handleContinue}>
            <div className="form-row">
              <div className="form-group">
                <label>Recipient Full Name *</label>
                <input className="form-control" required value={form.shippingName} onChange={(e) => setForm({ ...form, shippingName: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Mobile Number *</label>
                <input className="form-control" required placeholder="10-digit mobile" value={form.shippingPhone} onChange={(e) => setForm({ ...form, shippingPhone: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label>House / Flat / Street Address *</label>
              <input className="form-control" required placeholder="Complete street address" value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City *</label>
                <input className="form-control" required value={form.shippingCity} onChange={(e) => setForm({ ...form, shippingCity: e.target.value })} />
              </div>
              <div className="form-group">
                <label>State *</label>
                <input className="form-control" required value={form.shippingState} onChange={(e) => setForm({ ...form, shippingState: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label>Pincode *</label>
              <input className="form-control" required placeholder="6-digit pincode" value={form.shippingPincode} onChange={(e) => setForm({ ...form, shippingPincode: e.target.value })} />
            </div>

            <button type="submit" className="btn btn-cta btn-lg btn-block" style={{ marginTop: 10 }}>
              Continue to Payment <ArrowRight size={18} />
            </button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Order Summary ({cart.totalQuantity} items)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
            {items.map((i) => (
              <div key={i.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', gap: 10 }}>
                <span>{i.productName} × <strong>{i.quantity}</strong></span>
                <span style={{ fontWeight: 600 }}>{formatINR(i.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
            <div className="summary-row"><span>Subtotal</span><span>{formatINR(cart.subtotal)}</span></div>
            <div className="summary-row" style={{ color: '#2e7d32' }}><span>Discount</span><span>- {formatINR(cart.discount)}</span></div>
            <div className="summary-row"><span>Delivery</span><span>{Number(cart.deliveryFee) === 0 ? 'FREE' : formatINR(cart.deliveryFee)}</span></div>
            <div className="summary-row"><span>GST (18%)</span><span>{formatINR(cart.tax)}</span></div>
            <div className="summary-row summary-total"><span>Total Payable</span><span>{formatINR(cart.total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
