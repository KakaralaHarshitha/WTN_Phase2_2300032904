import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, RefreshCw, ShieldCheck } from 'lucide-react';
import { api, DELIVERY_STAGES, formatINR, stageLabel } from '../api';
import { useShop } from '../context/ShopContext';

const EMPTY_FORM = {
  name: '', brand: '', description: '', price: '', originalPrice: '', sku: '', imageUrl: '', categoryId: '', initialStock: 25, featured: false,
};

export default function AdminDashboardPage() {
  const { user, categories, notify } = useShop();
  const [tab, setTab] = useState('products');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({ totalProducts: 0, totalCustomers: 0, totalOrders: 0, totalRevenue: 0 });
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [payments, setPayments] = useState([]);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [stockDraft, setStockDraft] = useState({});

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pStats, aStats, oStats, payStats, pList, invList, oList, dList, payList] = await Promise.all([
        api.adminProductStats().catch(() => ({ data: {} })),
        api.adminAuthStats().catch(() => ({ data: {} })),
        api.adminOrderStats().catch(() => ({ data: {} })),
        api.adminPaymentStats().catch(() => ({ data: {} })),
        api.getAllProducts().catch(() => ({ data: [] })),
        api.getInventory().catch(() => ({ data: [] })),
        api.adminOrders().catch(() => ({ data: [] })),
        api.adminDeliveries().catch(() => ({ data: [] })),
        api.adminPayments().catch(() => ({ data: [] })),
      ]);

      setStats({
        totalProducts: pStats.data?.totalProducts ?? 0,
        totalCustomers: aStats.data?.totalCustomers ?? 0,
        totalOrders: oStats.data?.totalOrders ?? 0,
        totalRevenue: payStats.data?.totalRevenue ?? 0,
      });
      setProducts(pList.data || []);
      setInventory(invList.data || []);
      setOrders(oList.data || []);
      setDeliveries(dList.data || []);
      setPayments(payList.data || []);

      const drafts = {};
      (invList.data || []).forEach((i) => { drafts[i.productId] = i.availableQuantity; });
      setStockDraft(drafts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') loadAll();
    else setLoading(false);
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ textAlign: 'center', padding: 50 }}>
          <h2>Admin Access Required</h2>
          <p style={{ color: '#64748b', margin: '8px 0 18px' }}>Administrator access is provisioned on the server.</p>
          <Link to="/login" className="btn btn-primary">Go to Login</Link>
        </div>
      </div>
    );
  }

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : Number(form.price),
        categoryId: Number(form.categoryId || categories[0]?.id),
        initialStock: Number(form.initialStock || 25),
      };
      if (editingId) {
        await api.updateProduct(editingId, payload);
        notify('Product updated successfully!', 'success');
      } else {
        await api.createProduct(payload);
        notify('Product added & inventory initialized!', 'success');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      notify(err.message || 'Could not save product.', 'error');
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      brand: p.brand || '',
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice || p.price,
      sku: p.sku,
      imageUrl: p.imageUrl,
      categoryId: p.categoryId,
      initialStock: p.stockQuantity ?? 25,
      featured: Boolean(p.featured),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product from the storefront?')) return;
    try {
      await api.deleteProduct(id);
      notify('Product deleted.', 'info');
      await loadAll();
    } catch (err) {
      notify(err.message || 'Delete failed.', 'error');
    }
  };

  const handleUpdateStock = async (productId) => {
    try {
      await api.updateInventory(productId, { availableQuantity: Number(stockDraft[productId]) });
      notify('Stock updated!', 'success');
      await loadAll();
    } catch (err) {
      notify(err.message || 'Stock update failed.', 'error');
    }
  };

  const handleUpdateDelivery = async (orderNumber, status) => {
    try {
      await api.updateDeliveryStatus(orderNumber, { status });
      notify(`Order ${orderNumber} updated to ${stageLabel(status)}!`, 'success');
      await loadAll();
    } catch (err) {
      notify(err.message || 'Status update failed.', 'error');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={28} color="#2874f0" />
          <div>
            <h1 style={{ fontSize: '1.6rem' }}>Admin Control Center</h1>
            <p style={{ color: '#64748b', fontSize: '0.86rem' }}>Live overview across all 7 microservices</p>
          </div>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadAll}>
          <RefreshCw size={15} /> Refresh Data
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{ borderTop: '4px solid #2874f0' }}>
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.totalProducts}</div>
        </div>
        <div className="stat-card" style={{ borderTop: '4px solid #7c3aed' }}>
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{stats.totalCustomers}</div>
        </div>
        <div className="stat-card" style={{ borderTop: '4px solid #fb641b' }}>
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{stats.totalOrders}</div>
        </div>
        <div className="stat-card" style={{ borderTop: '4px solid #2e7d32' }}>
          <div className="stat-label">Total Revenue (Paid)</div>
          <div className="stat-value" style={{ color: '#2e7d32' }}>{formatINR(stats.totalRevenue)}</div>
        </div>
      </div>

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>Products ({products.length})</button>
        <button type="button" className={`tab-btn ${tab === 'inventory' ? 'active' : ''}`} onClick={() => setTab('inventory')}>Inventory ({inventory.length})</button>
        <button type="button" className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>Orders ({orders.length})</button>
        <button type="button" className={`tab-btn ${tab === 'deliveries' ? 'active' : ''}`} onClick={() => setTab('deliveries')}>Deliveries ({deliveries.length})</button>
        <button type="button" className={`tab-btn ${tab === 'payments' ? 'active' : ''}`} onClick={() => setTab('payments')}>Payments ({payments.length})</button>
      </div>

      {loading ? (
        <div className="loading-box"><div className="spinner" /><span>Loading dashboard data...</span></div>
      ) : (
        <>
          {tab === 'products' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="card">
                <h3 style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Plus size={18} /> {editingId ? 'Edit Product' : 'Add New Product'}
                </h3>
                <form onSubmit={handleSaveProduct}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Product Name *</label>
                      <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Brand</label>
                      <input className="form-control" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Category *</label>
                      <select className="form-control" required value={form.categoryId || categories[0]?.id || ''} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>SKU Code *</label>
                      <input className="form-control" required placeholder="e.g. EL-DEMO-099" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Sale Price (₹) *</label>
                      <input type="number" step="0.01" className="form-control" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Original MRP (₹)</label>
                      <input type="number" step="0.01" className="form-control" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Image URL *</label>
                      <input className="form-control" required placeholder="https://..." value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Stock Quantity</label>
                      <input type="number" min="0" className="form-control" value={form.initialStock} onChange={(e) => setForm({ ...form, initialStock: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description *</label>
                    <textarea className="form-control" rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 14, fontSize: '0.88rem', fontWeight: 600 }}>
                    <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                    Feature on Home Page
                  </label>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="submit" className="btn btn-primary">{editingId ? 'Update Product' : 'Add Product'}</button>
                    {editingId && <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>Cancel Edit</button>}
                  </div>
                </form>
              </div>

              <div className="card table-wrap">
                <table>
                  <thead><tr><th>Product</th><th>Category</th><th>SKU</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.categoryName}</td>
                        <td>{p.sku}</td>
                        <td>{formatINR(p.price)}</td>
                        <td>{p.stockQuantity ?? 0}</td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(p)}><Pencil size={14} /></button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'inventory' && (
            <div className="card table-wrap">
              <table>
                <thead><tr><th>ID</th><th>Product</th><th>SKU</th><th>Status</th><th>Available Qty</th><th>Update</th></tr></thead>
                <tbody>
                  {inventory.map((inv) => {
                    const low = inv.availableQuantity <= inv.lowStockThreshold;
                    return (
                      <tr key={inv.id}>
                        <td>#{inv.productId}</td>
                        <td><strong>{inv.productName}</strong></td>
                        <td>{inv.sku}</td>
                        <td>
                          <span className={`badge ${inv.availableQuantity === 0 ? 'badge-danger' : low ? 'badge-warning' : 'badge-success'}`}>
                            {inv.availableQuantity === 0 ? 'Out of Stock' : low ? 'Low Stock' : 'Healthy'}
                          </span>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            className="form-control"
                            style={{ width: 95 }}
                            value={stockDraft[inv.productId] ?? inv.availableQuantity}
                            onChange={(e) => setStockDraft({ ...stockDraft, [inv.productId]: e.target.value })}
                          />
                        </td>
                        <td>
                          <button type="button" className="btn btn-blue btn-sm" onClick={() => handleUpdateStock(inv.productId)}>Save Stock</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'orders' && (
            <div className="card table-wrap">
              <table>
                <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>No orders placed yet.</td></tr>
                  ) : orders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.orderNumber}</strong></td>
                      <td>{o.customerName}<div style={{ fontSize: '0.76rem', color: '#64748b' }}>{o.customerEmail}</div></td>
                      <td>{o.items?.length || 0} item(s)</td>
                      <td><strong>{formatINR(o.totalAmount)}</strong></td>
                      <td>{o.paymentMethod} · <span className={`badge ${o.paymentStatus === 'SUCCESS' ? 'badge-success' : o.paymentStatus === 'FAILED' ? 'badge-danger' : 'badge-warning'}`}>{o.paymentStatus}</span></td>
                      <td><span className="badge badge-info">{stageLabel(o.status)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'deliveries' && (
            <div className="card table-wrap">
              <table>
                <thead><tr><th>Order ID</th><th>Tracking #</th><th>Customer</th><th>Current Stage</th><th>Update Stage</th></tr></thead>
                <tbody>
                  {deliveries.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No deliveries created yet.</td></tr>
                  ) : deliveries.map((d) => (
                    <tr key={d.id}>
                      <td><strong>{d.orderNumber}</strong></td>
                      <td>{d.trackingNumber}</td>
                      <td>{d.customerName}</td>
                      <td><span className="badge badge-info">{stageLabel(d.currentStatus)}</span></td>
                      <td>
                        <select
                          className="form-control"
                          style={{ width: 200 }}
                          value={d.currentStatus}
                          onChange={(e) => handleUpdateDelivery(d.orderNumber, e.target.value)}
                        >
                          {DELIVERY_STAGES.map((s) => (
                            <option key={s.key} value={s.key}>{s.label}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'payments' && (
            <div className="card table-wrap">
              <table>
                <thead><tr><th>Transaction ID</th><th>Order ID</th><th>Method</th><th>Mock Ref</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>No payment transactions yet.</td></tr>
                  ) : payments.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.transactionId}</strong></td>
                      <td>{p.orderNumber}</td>
                      <td>{p.paymentMethod}</td>
                      <td>{p.mockReference}</td>
                      <td><strong>{formatINR(p.amount)}</strong></td>
                      <td>
                        <span className={`badge ${p.status === 'SUCCESS' ? 'badge-success' : p.status === 'FAILED' ? 'badge-danger' : 'badge-warning'}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
