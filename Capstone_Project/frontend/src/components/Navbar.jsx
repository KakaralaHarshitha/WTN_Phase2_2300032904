import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Heart, User, Package, ShieldCheck, LogOut } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function Navbar() {
  const { user, cart, wishlist, categories, logout } = useShop();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar-wrap">
      <div className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand">
            <span className="brand-badge">S</span>
            <span>Shop<span className="brand-accent">Nova</span></span>
          </Link>

          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search electronics, shoes, books, appliances..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" aria-label="Search products">
              <Search size={19} />
            </button>
          </form>

          <nav className="nav-actions">
            {user ? (
              <>
                <Link to="/profile" className="nav-link" title="Customer Profile">
                  <User size={18} />
                  <span>{user.name?.split(' ')[0]}</span>
                </Link>
                <Link to="/orders" className="nav-link">
                  <Package size={18} />
                  <span>Orders</span>
                </Link>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="nav-link highlight">
                    <ShieldCheck size={17} />
                    <span>Admin</span>
                  </Link>
                )}
                <button type="button" className="nav-link" onClick={handleLogout} title="Logout">
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-link highlight">Register</Link>
              </>
            )}

            <Link to="/wishlist" className="nav-link" title="Wishlist">
              <Heart size={18} />
              {wishlist.length > 0 && <span className="count-badge">{wishlist.length}</span>}
            </Link>

            <Link to="/cart" className="nav-link" title="Shopping Cart">
              <ShoppingCart size={18} />
              <span>Cart</span>
              <span className="count-badge">{cart?.totalQuantity || 0}</span>
            </Link>
          </nav>
        </div>
      </div>

      <div className="subnav">
        <div className="container subnav-inner">
          <Link to="/products">All Products</Link>
          {categories.map((cat) => (
            <Link key={cat.id} to={`/products?category=${cat.slug}`}>{cat.name}</Link>
          ))}
          <Link to="/track">Track Order</Link>
        </div>
      </div>
    </header>
  );
}
