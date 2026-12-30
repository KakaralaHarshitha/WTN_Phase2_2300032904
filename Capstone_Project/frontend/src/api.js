export const SERVICE_URLS = {
  auth: import.meta.env.VITE_AUTH_URL || 'http://localhost:8081',
  product: import.meta.env.VITE_PRODUCT_URL || 'http://localhost:8082',
  cart: import.meta.env.VITE_CART_URL || 'http://localhost:8083',
  order: import.meta.env.VITE_ORDER_URL || 'http://localhost:8084',
  payment: import.meta.env.VITE_PAYMENT_URL || 'http://localhost:8085',
  inventory: import.meta.env.VITE_INVENTORY_URL || 'http://localhost:8086',
  delivery: import.meta.env.VITE_DELIVERY_URL || 'http://localhost:8087',
};

export function getToken() {
  return localStorage.getItem('shopnova_token');
}

async function request(service, path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${SERVICE_URLS[service]}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok && res.status !== 402) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return { ok: res.ok, status: res.status, data };
}

export const api = {
  // AuthService (8081)
  register: (body) => request('auth', '/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('auth', '/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('auth', '/api/auth/logout', { method: 'POST' }),
  me: () => request('auth', '/api/auth/me'),
  updateProfile: (body) => request('auth', '/api/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  adminUsers: () => request('auth', '/api/auth/admin/users'),
  adminAuthStats: () => request('auth', '/api/auth/admin/stats'),

  // ProductService (8082)
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request('product', `/api/products${suffix}`);
  },
  getAllProducts: () => request('product', '/api/products/all'),
  getFeaturedProducts: () => request('product', '/api/products/featured'),
  getCategories: () => request('product', '/api/products/categories'),
  getProductById: (id) => request('product', `/api/products/${id}`),
  createProduct: (body) => request('product', '/api/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => request('product', `/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request('product', `/api/products/${id}`, { method: 'DELETE' }),
  getReviews: (productId) => request('product', `/api/products/${productId}/reviews`),
  addReview: (productId, body) => request('product', `/api/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  getWishlist: () => request('product', '/api/wishlist'),
  addWishlistItem: (productId) => request('product', '/api/wishlist/items', { method: 'POST', body: JSON.stringify({ productId }) }),
  removeWishlistItem: (productId) => request('product', `/api/wishlist/items/${productId}`, { method: 'DELETE' }),
  adminProductStats: () => request('product', '/api/products/admin/stats'),

  // CartService (8083)
  getCart: () => request('cart', '/api/cart'),
  addToCart: (productId, quantity = 1) => request('cart', '/api/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  updateCartQty: (productId, quantity) => request('cart', `/api/cart/items/${productId}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  removeCartItem: (productId) => request('cart', `/api/cart/items/${productId}`, { method: 'DELETE' }),
  clearCart: () => request('cart', '/api/cart/clear', { method: 'DELETE' }),

  // OrderService (8084)
  checkout: (body) => request('order', '/api/orders/checkout', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request('order', '/api/orders/my-orders'),
  getOrderByNumber: (orderNumber) => request('order', `/api/orders/number/${orderNumber}`),
  adminOrders: () => request('order', '/api/orders/admin/all'),
  adminOrderStats: () => request('order', '/api/orders/admin/stats'),

  // PaymentService (8085)
  getMyPayments: () => request('payment', '/api/payments/my-payments'),
  adminPayments: () => request('payment', '/api/payments/admin/all'),
  adminPaymentStats: () => request('payment', '/api/payments/admin/stats'),

  // InventoryService (8086)
  getInventory: () => request('inventory', '/api/inventory'),
  updateInventory: (productId, body) => request('inventory', `/api/inventory/${productId}`, { method: 'PUT', body: JSON.stringify(body) }),

  // DeliveryService (8087)
  trackByOrder: (orderNumber) => request('delivery', `/api/deliveries/order/${orderNumber}`),
  trackByNumber: (trackingNumber) => request('delivery', `/api/deliveries/track/${trackingNumber}`),
  adminDeliveries: () => request('delivery', '/api/deliveries/admin/all'),
  updateDeliveryStatus: (orderNumber, body) => request('delivery', `/api/deliveries/order/${orderNumber}/status`, { method: 'PUT', body: JSON.stringify(body) }),
};

export function formatINR(value) {
  const num = Number(value || 0);
  return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export const DELIVERY_STAGES = [
  { key: 'ORDER_PLACED', label: 'Order Placed' },
  { key: 'PAYMENT_CONFIRMED', label: 'Payment Confirmed' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

export function stageLabel(key) {
  const found = DELIVERY_STAGES.find((s) => s.key === key);
  return found ? found.label : (key || '').replace(/_/g, ' ');
}
