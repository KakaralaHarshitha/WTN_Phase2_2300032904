import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, CreditCard, PackageCheck } from 'lucide-react';
import { api } from '../api';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const { categories } = useShop();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getFeaturedProducts()
      .then(({ data }) => setFeatured(data || []))
      .catch((err) => setError(err.message || 'Unable to connect to ProductService (port 8082).'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-tag">Mega Festive Tech & Lifestyle Sale</span>
            <h1>Smart Shopping Across Electronics, Fashion & Daily Essentials</h1>
            <p>
              Discover curated products with live inventory verification, instant mock checkout, 7-stage delivery tracking, and verified customer reviews.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop Now <ArrowRight size={18} />
              </Link>
              <Link to="/track" className="btn btn-outline btn-lg" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                Track Your Order
              </Link>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-stats">
              <div className="hero-stat">
                <strong>18+</strong>
                <span>Curated Products</span>
              </div>
              <div className="hero-stat">
                <strong>5</strong>
                <span>Top Categories</span>
              </div>
              <div className="hero-stat">
                <strong>7</strong>
                <span>Microservices</span>
              </div>
              <div className="hero-stat">
                <strong>5% OFF</strong>
                <span>Orders above ₹5,000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <section className="section">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
              <Truck size={26} color="#2874f0" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Free Express Delivery</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>On orders above ₹999</div>
              </div>
            </div>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
              <CreditCard size={26} color="#2e7d32" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Simulated Checkout</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>COD, UPI & Mock Card</div>
              </div>
            </div>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
              <PackageCheck size={26} color="#fb641b" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>7-Stage Tracking</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Live status timeline</div>
              </div>
            </div>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
              <ShieldCheck size={26} color="#7c3aed" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Live Stock Protection</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Zero overselling guarantee</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Shop by Category</h2>
            <Link to="/products" className="btn btn-outline btn-sm">View All</Link>
          </div>
          <div className="category-grid">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.slug}`} className="category-card">
                <img src={cat.imageUrl} alt={cat.name} />
                <div className="category-card-body">{cat.name}</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Featured Deals & Bestsellers</h2>
            <Link to="/products" className="btn btn-blue btn-sm">Browse All Products</Link>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {loading ? (
            <div className="loading-box"><div className="spinner" /><span>Loading featured products...</span></div>
          ) : (
            <div className="product-grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
