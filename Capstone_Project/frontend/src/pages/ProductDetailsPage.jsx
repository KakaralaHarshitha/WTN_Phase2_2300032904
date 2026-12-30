import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, Heart, ShieldCheck, Truck, ArrowLeft } from 'lucide-react';
import { api, formatINR } from '../api';
import { useShop } from '../context/ShopContext';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const orderRef = searchParams.get('order') || '';
  const navigate = useNavigate();
  const { user, addToCart, toggleWishlist, isInWishlist, notify } = useShop();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, rRes] = await Promise.all([api.getProductById(id), api.getReviews(id)]);
      setProduct(pRes.data);
      setReviews(rRes.data || []);
    } catch (err) {
      setError(err.message || 'Product not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    await addToCart(product.id, qty);
  };

  const handleBuyNow = async () => {
    if (!user) return navigate('/login');
    const ok = await addToCart(product.id, qty);
    if (ok) navigate('/cart');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await api.addReview(product.id, { rating: Number(rating), title, comment, orderNumber: orderRef || undefined });
      notify('Thank you! Your review has been submitted.', 'success');
      setTitle('');
      setComment('');
      setRating(5);
      await loadData();
    } catch (err) {
      notify(err.message || 'Could not submit review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading-box"><div className="spinner" /><span>Loading product details...</span></div>;
  if (error || !product) return <div className="container" style={{ paddingTop: 28 }}><div className="alert alert-error">{error || 'Product not found.'}</div><Link to="/products" className="btn btn-primary">Back to Products</Link></div>;

  const stock = product.stockQuantity ?? 0;
  const saved = isInWishlist(product.id);

  return (
    <div className="container" style={{ paddingTop: 22 }}>
      <Link to="/products" className="btn btn-outline btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={15} /> Back to Products
      </Link>

      <div className="card detail-grid">
        <div style={{ background: '#f8fafc', borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
          <img
            src={product.imageUrl}
            alt={product.name}
            style={{ width: '100%', height: 400, objectFit: 'cover', display: 'block' }}
          />
        </div>

        <div>
          <span className="badge badge-info" style={{ marginBottom: 10 }}>{product.categoryName}</span>
          <h1 style={{ fontSize: '1.7rem', lineHeight: 1.25, marginBottom: 6 }}>{product.name}</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 12 }}>Brand: <strong>{product.brand}</strong> · SKU: {product.sku}</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <span className="rating-pill" style={{ fontSize: '0.88rem', padding: '4px 10px' }}>
              {Number(product.rating || 0).toFixed(1)} <Star size={13} fill="#fff" />
            </span>
            <span style={{ fontSize: '0.88rem', color: '#64748b' }}>{product.reviewCount || 0} ratings & reviews</span>
          </div>

          <div className="price-row" style={{ marginBottom: 14 }}>
            <span style={{ fontSize: '2rem', fontWeight: 800 }}>{formatINR(product.price)}</span>
            {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
              <>
                <span className="price-old" style={{ fontSize: '1.1rem' }}>{formatINR(product.originalPrice)}</span>
                <span className="badge badge-success">
                  Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </span>
              </>
            )}
          </div>

          <p style={{ color: '#334155', marginBottom: 18, lineHeight: 1.65 }}>{product.description}</p>

          <div className={`stock-text ${stock <= 0 ? 'stock-out' : stock <= 5 ? 'stock-low' : 'stock-in'}`} style={{ fontSize: '0.92rem', marginBottom: 16 }}>
            {stock <= 0 ? 'Out of Stock' : `In Stock — ${stock} units available`}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 18 }}>
            <div className="qty-control">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(Math.max(stock, 1), q + 1))}>+</button>
            </div>
            <button type="button" className="btn btn-primary btn-lg" disabled={stock <= 0} onClick={handleAddToCart}>
              <ShoppingCart size={18} /> Add to Cart
            </button>
            <button type="button" className="btn btn-cta btn-lg" disabled={stock <= 0} onClick={handleBuyNow}>
              Buy Now
            </button>
            <button type="button" className="btn btn-outline btn-lg" onClick={() => user ? toggleWishlist(product.id) : navigate('/login')}>
              <Heart size={18} color={saved ? '#e53935' : undefined} fill={saved ? '#e53935' : 'none'} />
              {saved ? 'Wishlisted' : 'Wishlist'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 18, paddingTop: 16, borderTop: '1px solid #e2e8f0', flexWrap: 'wrap', fontSize: '0.86rem', color: '#475569' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Truck size={16} color="#2874f0" /> Free delivery above ₹999</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ShieldCheck size={16} color="#2e7d32" /> 7-day easy replacement</span>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="split-layout" style={{ marginTop: 24 }}>
        <div className="card">
          <h2 className="section-title" style={{ marginBottom: 14 }}>Customer Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p style={{ color: '#64748b' }}>No reviews yet. Be the first to review this product!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.map((r) => (
                <div key={r.id} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="rating-pill">{r.rating} <Star size={11} fill="#fff" /></span>
                    <strong>{r.title}</strong>
                    {r.verifiedPurchase && <span className="badge badge-success">Verified</span>}
                  </div>
                  <p style={{ color: '#334155', fontSize: '0.92rem', marginBottom: 4 }}>{r.comment}</p>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    By {r.userName} · {new Date(r.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Write a Product Review</h3>
          {orderRef && <div className="alert alert-info">Reviewing delivered order <strong>{orderRef}</strong></div>}
          <form onSubmit={submitReview}>
            <div className="form-group">
              <label>Rating</label>
              <select className="form-control" value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value={5}>5 — Excellent</option>
                <option value={4}>4 — Very Good</option>
                <option value={3}>3 — Good</option>
                <option value={2}>2 — Fair</option>
                <option value={1}>1 — Poor</option>
              </select>
            </div>
            <div className="form-group">
              <label>Review Title</label>
              <input className="form-control" required placeholder="e.g. Worth every penny!" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Your Experience</label>
              <textarea className="form-control" rows={3} required placeholder="Share quality, performance, and delivery experience..." value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-blue btn-block" disabled={submitting}>
              {submitting ? 'Submitting...' : user ? 'Submit Review' : 'Login to Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
