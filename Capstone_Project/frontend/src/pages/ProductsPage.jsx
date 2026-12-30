import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const { categories } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  useEffect(() => {
    setLoading(true);
    setError('');
    api.getProducts({
      category: category === 'all' ? '' : category,
      search,
      sort,
      minPrice,
      maxPrice,
      size: 50,
    })
      .then(({ data }) => setProducts(data?.content || []))
      .catch((err) => setError(err.message || 'Failed to load products.'))
      .finally(() => setLoading(false));
  }, [category, search, sort, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const applyPrice = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (localMin) next.set('minPrice', localMin); else next.delete('minPrice');
    if (localMax) next.set('maxPrice', localMax); else next.delete('maxPrice');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setLocalMin('');
    setLocalMax('');
    setSearchParams({});
  };

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <div className="catalog-layout">
        <aside className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.02rem' }}>Filters</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>Reset</button>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              className="form-control"
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <form onSubmit={applyPrice}>
            <div className="form-group">
              <label>Min Price (₹)</label>
              <input
                type="number"
                className="form-control"
                placeholder="0"
                value={localMin}
                onChange={(e) => setLocalMin(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Max Price (₹)</label>
              <input
                type="number"
                className="form-control"
                placeholder="100000"
                value={localMax}
                onChange={(e) => setLocalMax(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-blue btn-sm btn-block">Apply Price Filter</button>
          </form>

          <div style={{ marginTop: 18 }}>
            <label style={{ fontSize: '0.84rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Quick Ranges</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setLocalMin(''); setLocalMax('2000'); setSearchParams({ ...(category !== 'all' ? { category } : {}), maxPrice: '2000' }); }}>Under ₹2,000</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setLocalMin('2000'); setLocalMax('10000'); setSearchParams({ ...(category !== 'all' ? { category } : {}), minPrice: '2000', maxPrice: '10000' }); }}>₹2,000 – ₹10,000</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setLocalMin('10000'); setLocalMax(''); setSearchParams({ ...(category !== 'all' ? { category } : {}), minPrice: '10000' }); }}>Above ₹10,000</button>
            </div>
          </div>
        </aside>

        <section>
          <div className="card" style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem' }}>
                {category === 'all' ? 'All Products' : categories.find((c) => c.slug === category)?.name || category}
              </h2>
              <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
                Showing {products.length} product{products.length === 1 ? '' : 's'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>Sort by:</label>
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {loading ? (
            <div className="loading-box"><div className="spinner" /><span>Loading catalog...</span></div>
          ) : products.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <h3>No products match your filters</h3>
              <p style={{ color: '#64748b', margin: '8px 0 16px' }}>Try resetting the price range or switching categories.</p>
              <button type="button" className="btn btn-primary" onClick={clearFilters}>Show All Products</button>
            </div>
          ) : (
            <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
