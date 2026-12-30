import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { formatINR } from '../api';
import { useShop } from '../context/ShopContext';

export default function WishlistPage() {
  const { user, wishlist, addToCart, toggleWishlist } = useShop();

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h2>Please login to view your wishlist</h2>
          <Link to="/login" className="btn btn-primary btn-lg" style={{ marginTop: 14 }}>Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: 18 }}>My Wishlist ({wishlist.length})</h1>

      {wishlist.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 56 }}>
          <Heart size={46} color="#94a3b8" style={{ marginBottom: 12 }} />
          <h3>Your wishlist is empty</h3>
          <p style={{ color: '#64748b', margin: '8px 0 18px' }}>Tap the heart icon on any product to save it for later.</p>
          <Link to="/products" className="btn btn-primary btn-lg">Browse Products</Link>
        </div>
      ) : (
        <div className="product-grid">
          {wishlist.map((p) => (
            <div key={p.id} className="product-card">
              <div className="product-img-wrap">
                <Link to={`/products/${p.id}`}>
                  <img src={p.imageUrl} alt={p.name} />
                </Link>
              </div>
              <div className="product-body">
                <span className="product-cat">{p.categoryName}</span>
                <Link to={`/products/${p.id}`} className="product-name">{p.name}</Link>
                <div className="price-row"><span className="price-now">{formatINR(p.price)}</span></div>
                <div className="product-actions">
                  <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => addToCart(p.id, 1)}>
                    <ShoppingCart size={14} /> Move to Cart
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => toggleWishlist(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
