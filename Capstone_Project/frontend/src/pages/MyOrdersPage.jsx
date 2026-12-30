import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Star, Package } from 'lucide-react';
import { api, formatINR, stageLabel } from '../api';
import { useShop } from '../context/ShopContext';

export default function MyOrdersPage() {
  const { user } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return setLoading(false);
    api.getMyOrders()
      .then(({ data }) => setOrders(data || []))
      .catch((err) => setError(err.message || 'Could not load orders.'))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Please login to view your orders</h2>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: 14 }}>Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: 18 }}>My Orders ({orders.length})</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-box"><div className="spinner" /><span>Loading orders...</span></div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 52 }}>
          <Package size={48} color="#94a3b8" style={{ marginBottom: 10 }} />
          <h3>No orders placed yet</h3>
          <p style={{ color: '#64748b', margin: '8px 0 18px' }}>Start shopping to see your order history here.</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((order) => {
            const failed = order.status === 'PAYMENT_FAILED';
            const delivered = order.status === 'DELIVERED';
            return (
              <div key={order.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, paddingBottom: 12, borderBottom: '1px solid #e2e8f0', marginBottom: 12 }}>
                  <div>
                    <strong>{order.orderNumber}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Placed on {new Date(order.createdAt).toLocaleString('en-IN')} · {order.paymentMethod} ({order.paymentStatus})
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={`badge ${failed ? 'badge-danger' : delivered ? 'badge-success' : 'badge-info'}`}>
                      {stageLabel(order.status)}
                    </span>
                    <strong style={{ fontSize: '1.08rem' }}>{formatINR(order.totalAmount)}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                  {(order.items || []).map((item) => (
                    <div key={item.id || item.productId} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <img src={item.productImage} alt={item.productName} style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 6, border: '1px solid #e2e8f0' }} />
                      <div style={{ flex: 1 }}>
                        <Link to={`/products/${item.productId}`} style={{ fontWeight: 600 }}>{item.productName}</Link>
                        <div style={{ fontSize: '0.82rem', color: '#64748b' }}>Qty: {item.quantity} × {formatINR(item.unitPrice)}</div>
                      </div>
                      {delivered && (
                        <Link to={`/products/${item.productId}?order=${order.orderNumber}`} className="btn btn-outline btn-sm">
                          <Star size={14} /> Write Review
                        </Link>
                      )}
                    </div>
                  ))}
                </div>

                {!failed && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      Tracking #: <strong>{order.trackingNumber || 'Pending'}</strong> · TXN: {order.paymentTransactionId}
                    </span>
                    <Link to={`/track/${order.orderNumber}`} className="btn btn-blue btn-sm">
                      <Truck size={15} /> Track Order Progress
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
