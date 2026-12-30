import React, { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { CheckCircle2, Truck, Package } from 'lucide-react';
import { api, formatINR, stageLabel } from '../api';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && orderNumber) {
      api.getOrderByNumber(orderNumber)
        .then(({ data }) => setOrder(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [order, orderNumber]);

  if (loading) return <div className="loading-box"><div className="spinner" /><span>Loading order confirmation...</span></div>;

  return (
    <div className="container" style={{ paddingTop: 32, maxWidth: 820 }}>
      <div className="card" style={{ padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <CheckCircle2 size={62} color="#2e7d32" />
          <h1 style={{ fontSize: '1.9rem', marginTop: 10 }}>Order Confirmed!</h1>
          <p style={{ color: '#64748b', marginTop: 4 }}>
            Thank you for shopping with ShopNova. Inventory has been updated and delivery tracking is live.
          </p>
        </div>

        {order && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, background: '#f8fafc', padding: 16, borderRadius: 10, marginBottom: 20 }}>
              <div><div style={{ fontSize: '0.76rem', color: '#64748b' }}>Order ID</div><strong>{order.orderNumber}</strong></div>
              <div><div style={{ fontSize: '0.76rem', color: '#64748b' }}>Transaction ID</div><strong>{order.paymentTransactionId || 'N/A'}</strong></div>
              <div><div style={{ fontSize: '0.76rem', color: '#64748b' }}>Tracking Number</div><strong>{order.trackingNumber || 'Generated'}</strong></div>
              <div><div style={{ fontSize: '0.76rem', color: '#64748b' }}>Status</div><span className="badge badge-success">{stageLabel(order.status)}</span></div>
            </div>

            <h3 style={{ marginBottom: 10 }}>Ordered Items ({order.items?.length || 0})</h3>
            <div className="table-wrap" style={{ marginBottom: 20 }}>
              <table>
                <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Line Total</th></tr></thead>
                <tbody>
                  {(order.items || []).map((item) => (
                    <tr key={item.id || item.productId}>
                      <td><strong>{item.productName}</strong></td>
                      <td>{formatINR(item.unitPrice)}</td>
                      <td>{item.quantity}</td>
                      <td><strong>{formatINR(item.lineTotal)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
              <div>
                <div style={{ fontSize: '0.84rem', color: '#64748b' }}>Total Amount ({order.paymentMethod} · {order.paymentStatus})</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatINR(order.totalAmount)}</div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to={`/track/${order.orderNumber}`} className="btn btn-blue btn-lg">
                  <Truck size={18} /> Track Order
                </Link>
                <Link to="/orders" className="btn btn-outline btn-lg">
                  <Package size={18} /> My Orders
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
