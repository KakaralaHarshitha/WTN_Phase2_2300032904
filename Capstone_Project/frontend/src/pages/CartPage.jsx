import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatINR } from '../api';
import { useShop } from '../context/ShopContext';

export default function CartPage() {
  const { user, cart, updateCartQty, removeFromCart } = useShop();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Please login to view your shopping cart</h2>
          <p style={{ color: '#64748b', margin: '8px 0 18px' }}>Your selected items are saved securely in CartService.</p>
          <Link to="/login" className="btn btn-primary btn-lg">Login Now</Link>
        </div>
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: 18 }}>Shopping Cart ({cart?.totalQuantity || 0} items)</h1>

      {items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 56 }}>
          <ShoppingBag size={48} color="#94a3b8" style={{ marginBottom: 12 }} />
          <h3>Your cart is empty</h3>
          <p style={{ color: '#64748b', margin: '8px 0 20px' }}>Add products from our catalog to get started.</p>
          <Link to="/products" className="btn btn-primary btn-lg">Continue Shopping</Link>
        </div>
      ) : (
        <div className="split-layout">
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {items.map((item) => (
              <div key={item.productId} style={{ display: 'flex', gap: 16, padding: 18, borderBottom: '1px solid #e2e8f0', alignItems: 'center', flexWrap: 'wrap' }}>
                <Link to={`/products/${item.productId}`}>
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    style={{ width: 92, height: 92, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }}
                  />
                </Link>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <span style={{ fontSize: '0.74rem', color: '#2874f0', fontWeight: 700, textTransform: 'uppercase' }}>{item.categoryName}</span>
                  <Link to={`/products/${item.productId}`} style={{ display: 'block', fontWeight: 700, margin: '2px 0 6px' }}>{item.productName}</Link>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{formatINR(item.unitPrice)} <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 400 }}>each</span></div>
                </div>
                <div className="qty-control">
                  <button type="button" onClick={() => updateCartQty(item.productId, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => updateCartQty(item.productId, item.quantity + 1)}>+</button>
                </div>
                <div style={{ minWidth: 100, textAlign: 'right', fontWeight: 800 }}>
                  {formatINR(item.lineTotal)}
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeFromCart(item.productId)} title="Remove">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid #e2e8f0' }}>Price Summary</h3>
            <div className="summary-row"><span>Subtotal ({cart.totalQuantity} items)</span><span>{formatINR(cart.subtotal)}</span></div>
            <div className="summary-row" style={{ color: '#2e7d32' }}><span>Discount (5% above ₹5,000)</span><span>- {formatINR(cart.discount)}</span></div>
            <div className="summary-row"><span>Delivery Fee</span><span>{Number(cart.deliveryFee) === 0 ? <strong style={{ color: '#2e7d32' }}>FREE</strong> : formatINR(cart.deliveryFee)}</span></div>
            <div className="summary-row"><span>GST (18%)</span><span>{formatINR(cart.tax)}</span></div>
            <div className="summary-row summary-total"><span>Total Payable</span><span>{formatINR(cart.total)}</span></div>

            <button type="button" className="btn btn-cta btn-lg btn-block" style={{ marginTop: 18 }} onClick={() => navigate('/checkout')}>
              Proceed to Checkout <ArrowRight size={18} />
            </button>
            <Link to="/products" className="btn btn-outline btn-block" style={{ marginTop: 10 }}>
              Add More Products
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
