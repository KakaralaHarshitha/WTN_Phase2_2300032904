import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { formatINR } from '../api';
import { useShop } from '../context/ShopContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist, user } = useShop();
  const navigate = useNavigate();

  const saved = isInWishlist(product.id);
  const stock = product.stockQuantity ?? 25;
  const outOfStock = stock <= 0;
  const discountPct =
    product.originalPrice && Number(product.originalPrice) > Number(product.price)
      ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)
      : 0;

  const handleAdd = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await addToCart(product.id, 1);
  };

  const handleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product.id);
  };

  return (
    <div className="product-card">
      <div className="product-img-wrap">
        <Link to={`/products/${product.id}`}>
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = 'https://via.placeholder.com/400x300?text=ShopNova';
            }}
          />
        </Link>
        {discountPct > 0 && <span className="discount-badge">{discountPct}% OFF</span>}
        <button
          type="button"
          className={`wishlist-fab ${saved ? 'active' : ''}`}
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          title={saved ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart size={17} fill={saved ? '#e53935' : 'none'} />
        </button>
      </div>

      <div className="product-body">
        <span className="product-cat">{product.categoryName}</span>
        <Link to={`/products/${product.id}`} className="product-name">
          {product.name}
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="rating-pill">
            {Number(product.rating || 4.3).toFixed(1)} <Star size={11} fill="#fff" />
          </span>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
            ({product.reviewCount || 0})
          </span>
        </div>

        <div className="price-row">
          <span className="price-now">{formatINR(product.price)}</span>
          {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
            <span className="price-old">{formatINR(product.originalPrice)}</span>
          )}
        </div>

        <div className={`stock-text ${outOfStock ? 'stock-out' : stock <= 5 ? 'stock-low' : 'stock-in'}`}>
          {outOfStock ? 'Out of Stock' : stock <= 5 ? `Only ${stock} left!` : `In Stock (${stock})`}
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm btn-block"
            disabled={outOfStock}
            onClick={handleAdd}
          >
            <ShoppingCart size={15} />
            {outOfStock ? 'Unavailable' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
