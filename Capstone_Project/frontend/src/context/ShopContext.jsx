import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getToken } from '../api';

const ShopContext = createContext(null);

const EMPTY_CART = { items: [], itemCount: 0, totalQuantity: 0, subtotal: 0, discount: 0, deliveryFee: 0, tax: 0, total: 0 };

export function ShopProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState(EMPTY_CART);
  const [wishlist, setWishlist] = useState([]);
  const [categories, setCategories] = useState([]);
  const [checkoutDraft, setCheckoutDraft] = useState(null);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!getToken()) {
      setCart(EMPTY_CART);
      return;
    }
    try {
      const { data } = await api.getCart();
      setCart(data || EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!getToken()) {
      setWishlist([]);
      return;
    }
    try {
      const { data } = await api.getWishlist();
      setWishlist(Array.isArray(data) ? data : []);
    } catch {
      setWishlist([]);
    }
  }, []);

  useEffect(() => {
    api.getCategories().then(({ data }) => setCategories(data || [])).catch(() => {});

    const initAuth = async () => {
      if (!getToken()) {
        setAuthLoading(false);
        return;
      }
      try {
        const { data } = await api.me();
        setUser(data);
        await Promise.all([refreshCart(), refreshWishlist()]);
      } catch {
        localStorage.removeItem('shopnova_token');
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    initAuth();
  }, [refreshCart, refreshWishlist]);

  const loginSuccess = async (token, userObj) => {
    localStorage.setItem('shopnova_token', token);
    setUser(userObj);
    await Promise.all([refreshCart(), refreshWishlist()]);
  };

  const logout = async () => {
    try {
      if (getToken()) await api.logout();
    } catch {}
    localStorage.removeItem('shopnova_token');
    setUser(null);
    setCart(EMPTY_CART);
    setWishlist([]);
    setCheckoutDraft(null);
    notify('You have been logged out.', 'info');
  };

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      notify('Please login to add products to your cart.', 'error');
      return false;
    }
    try {
      const { data } = await api.addToCart(productId, quantity);
      setCart(data);
      notify('Added to shopping cart!', 'success');
      return true;
    } catch (err) {
      notify(err.message || 'Could not add item to cart.', 'error');
      return false;
    }
  };

  const updateCartQty = async (productId, quantity) => {
    try {
      const { data } = await api.updateCartQty(productId, quantity);
      setCart(data);
    } catch (err) {
      notify(err.message || 'Could not update quantity.', 'error');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const { data } = await api.removeCartItem(productId);
      setCart(data);
      notify('Removed item from cart.', 'info');
    } catch (err) {
      notify(err.message || 'Could not remove item.', 'error');
    }
  };

  const isInWishlist = (productId) => wishlist.some((p) => p.id === productId);

  const toggleWishlist = async (productId) => {
    if (!user) {
      notify('Please login to manage your wishlist.', 'error');
      return false;
    }
    try {
      if (isInWishlist(productId)) {
        const { data } = await api.removeWishlistItem(productId);
        setWishlist(data || []);
        notify('Removed from wishlist.', 'info');
      } else {
        const { data } = await api.addWishlistItem(productId);
        setWishlist(data || []);
        notify('Saved to your wishlist!', 'success');
      }
      return true;
    } catch (err) {
      notify(err.message || 'Wishlist action failed.', 'error');
      return false;
    }
  };

  return (
    <ShopContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        cart,
        wishlist,
        categories,
        checkoutDraft,
        setCheckoutDraft,
        loginSuccess,
        logout,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        isInWishlist,
        notify,
      }}
    >
      {children}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
