import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Truck, ShieldCheck, AlertTriangle } from 'lucide-react';
import { api, formatINR } from '../api';
import { useShop } from '../context/ShopContext';

export default function PaymentPage() {
  const { user, cart, checkoutDraft, setCheckoutDraft, refreshCart, notify } = useShop();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [mockUpiId, setMockUpiId] = useState('harshitha@upi');
  const [mockCardType, setMockCardType] = useState('VISA-TEST');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Please login first</h2>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: 14 }}>Login</Link>
        </div>
      </div>
    );
  }

  if (!checkoutDraft || !(cart?.items?.length > 0)) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>No active checkout session</h2>
          <p style={{ color: '#64748b', margin: '8px 0 16px' }}>Please review your cart and enter delivery details first.</p>
          <Link to="/cart" className="btn btn-primary">Go to Cart</Link>
        </div>
      </div>
    );
  }

  const handlePay = async () => {
    setProcessing(true);
    setError('');
    try {
      const payload = {
        ...checkoutDraft,
        paymentMethod,
        mockUpiId,
        mockCardType,
        simulateFailure: paymentMethod === 'COD' ? false : simulateFailure,
      };
      const { ok, data } = await api.checkout(payload);

      if (!ok || !data?.success) {
        // Payment failed! Stock was NOT reduced and cart was NOT cleared.
        const msg = data?.message || 'Simulated payment failed. Stock was not reduced.';
        setError(`${msg} (Transaction ID: ${data?.transactionId || 'N/A'})`);
        // Generate a fresh idempotency key so the customer can retry cleanly
        setCheckoutDraft({
          ...checkoutDraft,
          idempotencyKey: `CHK-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        });
        notify('Payment failed — your cart is safe to retry.', 'error');
        return;
      }

      await refreshCart();
      const orderNum = data.order?.orderNumber;
      setCheckoutDraft(null);
      notify('Order placed successfully!', 'success');
      navigate(`/order-confirmation/${orderNum}`, { state: { order: data.order } });
    } catch (err) {
      setError(err.message || 'Order checkout failed.');
      notify(err.message || 'Checkout failed.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: 14 }}>Simulated Payment Gateway</h1>

      <div className="alert alert-info">
        <ShieldCheck size={18} />
        <span><strong>Demo Mode Only:</strong> This is a simulated academic payment gateway. Never enter real card numbers, CVVs, or banking PINs.</span>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="split-layout">
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Choose Payment Method</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, border: `2px solid ${paymentMethod === 'UPI' ? '#2874f0' : '#e2e8f0'}`, borderRadius: 10, cursor: 'pointer' }}>
              <input type="radio" name="method" checked={paymentMethod === 'UPI'} onChange={() => setPaymentMethod('UPI')} />
              <Smartphone size={22} color="#2874f0" />
              <div>
                <strong>Mock UPI Payment</strong>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Instant simulated approval using a demo UPI handle</div>
              </div>
            </label>

            {paymentMethod === 'UPI' && (
              <div style={{ paddingLeft: 34 }}>
                <div className="form-group">
                  <label>Mock UPI ID</label>
                  <input className="form-control" value={mockUpiId} onChange={(e) => setMockUpiId(e.target.value)} placeholder="demo@upi" />
                </div>
              </div>
            )}

            <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, border: `2px solid ${paymentMethod === 'CARD_MOCK' ? '#2874f0' : '#e2e8f0'}`, borderRadius: 10, cursor: 'pointer' }}>
              <input type="radio" name="method" checked={paymentMethod === 'CARD_MOCK'} onChange={() => setPaymentMethod('CARD_MOCK')} />
              <CreditCard size={22} color="#7c3aed" />
              <div>
                <strong>Mock Debit / Credit Card</strong>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>No real card number or CVV collected or stored</div>
              </div>
            </label>

            {paymentMethod === 'CARD_MOCK' && (
              <div style={{ paddingLeft: 34 }}>
                <div className="form-group">
                  <label>Demo Card Profile</label>
                  <select className="form-control" value={mockCardType} onChange={(e) => setMockCardType(e.target.value)}>
                    <option value="VISA-TEST">Test Visa Card (Mock •••• 4242)</option>
                    <option value="MASTERCARD-TEST">Test MasterCard (Mock •••• 5555)</option>
                    <option value="RUPAY-TEST">Test RuPay Card (Mock •••• 8888)</option>
                  </select>
                </div>
              </div>
            )}

            <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, border: `2px solid ${paymentMethod === 'COD' ? '#2874f0' : '#e2e8f0'}`, borderRadius: 10, cursor: 'pointer' }}>
              <input type="radio" name="method" checked={paymentMethod === 'COD'} onChange={() => { setPaymentMethod('COD'); setSimulateFailure(false); }} />
              <Truck size={22} color="#2e7d32" />
              <div>
                <strong>Cash on Delivery (COD)</strong>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Pay upon delivery — order is placed immediately</div>
              </div>
            </label>
          </div>

          {paymentMethod !== 'COD' && (
            <div style={{ padding: 14, background: '#fff4e5', borderRadius: 10, border: '1px solid #ffe0b2', marginBottom: 20 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                <input type="checkbox" checked={simulateFailure} onChange={(e) => setSimulateFailure(e.target.checked)} />
                Simulate Payment Failure (Demo Test Mode — verifies stock & cart are untouched)
              </label>
            </div>
          )}

          <button type="button" className="btn btn-cta btn-lg btn-block" disabled={processing} onClick={handlePay}>
            {processing
              ? 'Processing with Microservices...'
              : paymentMethod === 'COD'
                ? `Place COD Order — ${formatINR(cart.total)}`
                : simulateFailure
                  ? `Test Failed Payment — ${formatINR(cart.total)}`
                  : `Pay Now (Simulated) — ${formatINR(cart.total)}`}
          </button>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Delivery & Amount</h3>
          <div style={{ fontSize: '0.88rem', color: '#475569', background: '#f8fafc', padding: 12, borderRadius: 8, marginBottom: 14 }}>
            <strong>{checkoutDraft.shippingName}</strong><br />
            {checkoutDraft.shippingAddress}<br />
            {checkoutDraft.shippingCity}, {checkoutDraft.shippingState} - {checkoutDraft.shippingPincode}<br />
            Phone: {checkoutDraft.shippingPhone}
          </div>
          <div className="summary-row"><span>Items ({cart.totalQuantity})</span><span>{formatINR(cart.subtotal)}</span></div>
          <div className="summary-row" style={{ color: '#2e7d32' }}><span>Discount</span><span>- {formatINR(cart.discount)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{Number(cart.deliveryFee) === 0 ? 'FREE' : formatINR(cart.deliveryFee)}</span></div>
          <div className="summary-row"><span>GST (18%)</span><span>{formatINR(cart.tax)}</span></div>
          <div className="summary-row summary-total"><span>Total Amount</span><span>{formatINR(cart.total)}</span></div>
        </div>
      </div>
    </div>
  );
}
