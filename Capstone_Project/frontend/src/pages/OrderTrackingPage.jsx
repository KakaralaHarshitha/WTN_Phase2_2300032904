import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Check, MapPin, Search, Truck } from 'lucide-react';
import { api, DELIVERY_STAGES, stageLabel } from '../api';
import { useShop } from '../context/ShopContext';

export default function OrderTrackingPage() {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const { user } = useShop();

  const [inputCode, setInputCode] = useState(orderNumber || '');
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderNumber));
  const [error, setError] = useState('');

  const fetchTracking = async (code) => {
    if (!code) return;
    setLoading(true);
    setError('');
    try {
      const clean = code.trim().toUpperCase();
      const res = clean.startsWith('TRK-') ? await api.trackByNumber(clean) : await api.trackByOrder(clean);
      setDelivery(res.data);
    } catch (err) {
      setDelivery(null);
      setError(err.message || 'Order tracking not found. Please check your Order ID.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderNumber && user) {
      setInputCode(orderNumber);
      fetchTracking(orderNumber);
    } else {
      setLoading(false);
    }
  }, [orderNumber, user]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    navigate(`/track/${inputCode.trim().toUpperCase()}`);
    if (user) fetchTracking(inputCode.trim().toUpperCase());
  };

  const currentIdx = delivery ? DELIVERY_STAGES.findIndex((s) => s.key === delivery.currentStatus) : -1;

  return (
    <div className="container" style={{ paddingTop: 24, maxWidth: 960 }}>
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <Truck size={24} color="#2874f0" />
          <h1 style={{ fontSize: '1.5rem' }}>Track Your Order</h1>
        </div>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="form-control"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="Enter Order ID (e.g. ORD-20261229-...) or Tracking ID (TRK-...)"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
          />
          <button type="submit" className="btn btn-blue">
            <Search size={17} /> Track
          </button>
        </form>
        {!user && (
          <div className="alert alert-info" style={{ marginTop: 14, marginBottom: 0 }}>
            Please <Link to="/login" style={{ textDecoration: 'underline', fontWeight: 700 }}>login</Link> to view live order tracking details.
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading-box"><div className="spinner" /><span>Fetching live shipment timeline...</span></div>}

      {delivery && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, paddingBottom: 16, borderBottom: '1px solid #e2e8f0' }}>
            <div>
              <span className="badge badge-info">Tracking: {delivery.trackingNumber}</span>
              <h2 style={{ marginTop: 6 }}>Order {delivery.orderNumber}</h2>
              <p style={{ color: '#64748b', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <MapPin size={15} /> Current Location: <strong>{delivery.currentLocation}</strong>
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="badge badge-success" style={{ fontSize: '0.88rem', padding: '5px 12px' }}>
                {stageLabel(delivery.currentStatus)}
              </span>
              <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 6 }}>
                Est. Delivery: <strong>{delivery.estimatedDeliveryDate}</strong>
              </div>
            </div>
          </div>

          <div className="tracker">
            {DELIVERY_STAGES.map((stage, idx) => {
              const isDone = idx < currentIdx || (idx === currentIdx && delivery.currentStatus === 'DELIVERED');
              const isCurrent = idx === currentIdx && delivery.currentStatus !== 'DELIVERED';
              return (
                <div key={stage.key} className={`track-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                  <div className="track-dot">{isDone ? <Check size={17} /> : idx + 1}</div>
                  <div className="track-label">{stage.label}</div>
                </div>
              );
            })}
          </div>

          <h3 style={{ marginTop: 22, marginBottom: 12 }}>Shipment Activity Log</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...(delivery.history || [])].reverse().map((h) => (
              <div key={h.id} style={{ padding: 12, borderRadius: 8, background: '#f8fafc', borderLeft: '4px solid #2874f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <strong>{h.title}</strong>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {new Date(h.eventTime).toLocaleString('en-IN')}
                  </span>
                </div>
                <p style={{ fontSize: '0.86rem', color: '#334155', margin: '3px 0' }}>{h.description}</p>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Location: {h.location}</span>
              </div>
            ))}
          </div>

          {delivery.currentStatus === 'DELIVERED' && (
            <div className="alert alert-success" style={{ marginTop: 18 }}>
              Your order has been delivered! Visit <Link to="/orders" style={{ fontWeight: 700, textDecoration: 'underline' }}>My Orders</Link> to submit product reviews.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
