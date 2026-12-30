import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../api';
import ProductCard from '../components/ProductCard';

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.getProducts({ search: q, size: 50 })
      .then(({ data }) => setResults(data?.content || []))
      .catch((err) => setError(err.message || 'Search failed.'))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <div className="card" style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Search size={22} color="#2874f0" />
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Search results for "{q || 'All'}"</h2>
            <p style={{ fontSize: '0.84rem', color: '#64748b' }}>{results.length} matching products found</p>
          </div>
        </div>
        <Link to="/products" className="btn btn-outline btn-sm">Browse with Filters</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="loading-box"><div className="spinner" /><span>Searching products...</span></div>
      ) : results.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 50 }}>
          <h3>No products found for "{q}"</h3>
          <p style={{ color: '#64748b', margin: '8px 0 18px' }}>Try searching for "Sony", "Shoes", "Clean Code", "Air Fryer", or "Watch".</p>
          <Link to="/products" className="btn btn-primary">Explore All Products</Link>
        </div>
      ) : (
        <div className="product-grid">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
