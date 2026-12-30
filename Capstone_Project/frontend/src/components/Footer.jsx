import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>ShopNova Platform</h4>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              Full-stack Online Shopping & E-Commerce platform powered by 7 independent Spring Boot microservices, MySQL & React Vite.
            </p>
          </div>
          <div>
            <h4>Shop Categories</h4>
            <Link to="/products?category=electronics">Electronics</Link>
            <Link to="/products?category=fashion">Fashion</Link>
            <Link to="/products?category=home-appliances">Home Appliances</Link>
            <Link to="/products?category=books">Books</Link>
            <Link to="/products?category=accessories">Accessories</Link>
          </div>
          <div>
            <h4>Customer Area</h4>
            <Link to="/cart">Shopping Cart</Link>
            <Link to="/wishlist">My Wishlist</Link>
            <Link to="/orders">My Orders</Link>
            <Link to="/track">Track Order</Link>
            <Link to="/profile">Profile</Link>
          </div>
          <div>
            <h4>Demo Access</h4>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: 6 }}>
              Administrator access is configured on the server.
            </p>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
              Customers can register for an account.
            </p>
            <p style={{ fontSize: '0.78rem', color: '#fbbf24', marginTop: 8 }}>
              Simulated payments only — no real money charged.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} ShopNova E-Commerce Platform · B.Tech Final-Year Capstone Project (Wipro)
        </div>
      </div>
    </footer>
  );
}
