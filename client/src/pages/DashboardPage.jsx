import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { exportToCsv } from '../utils/csv.js';
import { Sidebar } from '../components/Sidebar.jsx';
import { OverviewSection } from '../components/OverviewSection.jsx';
import { ProductTable } from '../components/ProductTable.jsx';
import { MovementsSection } from '../components/MovementsSection.jsx';
import { AlertsSection } from '../components/AlertsSection.jsx';
import { CategoriesSection } from '../components/CategoriesSection.jsx';
import { SettingsSection } from '../components/SettingsSection.jsx';
import { ProductModal } from '../components/ProductModal.jsx';
import { StockModal } from '../components/StockModal.jsx';
import { HistoryModal } from '../components/HistoryModal.jsx';

const PAGE_TITLES = {
  overview: { title: 'Dashboard Overview', subtitle: 'Monitor stock levels, inventory value, and recent activity.' },
  products: { title: 'Products & Inventory', subtitle: 'Manage SKUs, pricing, thresholds, and export reports.' },
  movements: { title: 'Stock Movements', subtitle: 'Complete audit log of every stock-in and stock-out action.' },
  alerts: { title: 'Low Stock Alerts', subtitle: 'Items below minimum threshold or out of stock.' },
  categories: { title: 'Categories & Reports', subtitle: 'Category-wise inventory distribution and valuation.' },
  settings: { title: 'Settings', subtitle: 'Manage your profile and workspace preferences.' },
};

export function DashboardPage({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [stats, setStats] = useState({
    totalSKUs: 0,
    totalUnits: 0,
    totalValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    categories: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');

  const [activeStatCard, setActiveStatCard] = useState(null);
  const [productModal, setProductModal] = useState(null);
  const [stockProduct, setStockProduct] = useState(null);
  const [historyProduct, setHistoryProduct] = useState(null);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  }

  const fetchInventory = useCallback(async () => {
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'all') params.set('category', category);
      if (status !== 'all') params.set('status', status);
      if (sort !== 'newest') params.set('sort', sort);

      const queryStr = params.toString();
      const [prodData, allProdData, statsData, movementsData] = await Promise.all([
        apiRequest(`/api/products?${queryStr}`),
        queryStr ? apiRequest('/api/products') : Promise.resolve(null),
        apiRequest('/api/products/stats'),
        apiRequest('/api/products/movements?limit=100'),
      ]);
      setProducts(prodData.products);
      setAllProducts(allProdData ? allProdData.products : prodData.products);
      setStats(statsData.stats);
      setMovements(movementsData.movements);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, status, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchInventory, 200);
    return () => clearTimeout(timer);
  }, [fetchInventory]);

  async function handleSaveProduct(payload) {
    if (productModal?.mode === 'edit') {
      await apiRequest(`/api/products/${productModal.product._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast('Product updated successfully.');
    } else {
      await apiRequest('/api/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast('Product created successfully.');
    }
    await fetchInventory();
  }

  async function handleAdjustStock(productId, payload) {
    await apiRequest(`/api/products/${productId}/adjust`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast(`Stock ${payload.type === 'IN' ? 'added' : 'removed'} successfully.`);
    await fetchInventory();
  }

  async function handleDeleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}" (${product.sku})?`)) {
      return;
    }
    try {
      await apiRequest(`/api/products/${product._id}`, { method: 'DELETE' });
      showToast(`Deleted ${product.name}.`);
      await fetchInventory();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleExportProducts() {
    const headers = ['SKU', 'Name', 'Category', 'Quantity', 'Min Stock', 'Unit Price (INR)', 'Supplier'];
    const rows = products.map((p) => [
      p.sku,
      p.name,
      p.category,
      p.quantity,
      p.minStock,
      p.unitPrice,
      p.supplier || '',
    ]);
    exportToCsv('stockpulse-inventory.csv', headers, rows);
  }

  const alertCount = stats.lowStockCount + stats.outOfStockCount;
  const pageMeta = PAGE_TITLES[activeTab] || PAGE_TITLES.overview;

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={user}
        onLogout={logout}
        skuCount={stats.totalSKUs}
        alertCount={alertCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-shell">
        <header className="mobile-topbar">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰ Menu
          </button>
          <div className="brand">
            <span className="brand-badge">SP</span>
            <span>StockPulse</span>
          </div>
        </header>

        <main className="main-content">
          <div className="page-header">
            <div>
              <h1>{pageMeta.title}</h1>
              <p>{pageMeta.subtitle}</p>
            </div>
            {(activeTab === 'overview' || activeTab === 'products') && (
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {activeTab === 'products' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleExportProducts}
                    disabled={products.length === 0}
                  >
                    Export CSV
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setProductModal({ mode: 'create' })}
                >
                  + Add Product
                </button>
              </div>
            )}
          </div>

          {toast && <div className="alert alert-success">{toast}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          {loading ? (
            <div className="panel">
              <div className="empty-state">Loading StockPulse...</div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewSection
                  stats={stats}
                  allProducts={allProducts}
                  recentMovements={movements}
                  activeStatCard={activeStatCard}
                  onSelectStatCard={setActiveStatCard}
                  onRestock={(product) => setStockProduct(product)}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'products' && (
                <section className="panel">
                  <div className="toolbar">
                    <input
                      className="form-control search-input"
                      placeholder="Search by SKU, name, or supplier..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                      className="form-control filter-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="all">All Categories</option>
                      {stats.categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <select
                      className="form-control filter-select"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="all">All Statuses</option>
                      <option value="in_stock">In Stock</option>
                      <option value="low_stock">Low Stock</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                    <select
                      className="form-control filter-select"
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                    >
                      <option value="newest">Newest First</option>
                      <option value="name_asc">Name (A–Z)</option>
                      <option value="qty_asc">Quantity (Low–High)</option>
                      <option value="qty_desc">Quantity (High–Low)</option>
                    </select>
                  </div>

                  <ProductTable
                    products={products}
                    onEdit={(product) => setProductModal({ mode: 'edit', product })}
                    onAdjust={(product) => setStockProduct(product)}
                    onHistory={(product) => setHistoryProduct(product)}
                    onDelete={handleDeleteProduct}
                  />
                </section>
              )}

              {activeTab === 'movements' && <MovementsSection movements={movements} />}

              {activeTab === 'alerts' && (
                <AlertsSection
                  products={allProducts}
                  onRestock={(product) => setStockProduct(product)}
                />
              )}

              {activeTab === 'categories' && (
                <CategoriesSection
                  products={allProducts}
                  onSelectCategory={(cat) => {
                    setCategory(cat);
                    setActiveTab('products');
                  }}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsSection
                  user={user}
                  theme={theme}
                  onToggleTheme={onToggleTheme}
                  stats={stats}
                />
              )}
            </>
          )}
        </main>
      </div>

      {productModal && (
        <ProductModal
          product={productModal.product}
          onClose={() => setProductModal(null)}
          onSave={handleSaveProduct}
        />
      )}

      {stockProduct && (
        <StockModal
          product={stockProduct}
          onClose={() => setStockProduct(null)}
          onAdjust={handleAdjustStock}
        />
      )}

      {historyProduct && (
        <HistoryModal product={historyProduct} onClose={() => setHistoryProduct(null)} />
      )}
    </div>
  );
}
