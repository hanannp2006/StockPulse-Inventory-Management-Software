import { StatsCards } from './StatsCards.jsx';
import { StatsDetailPanel } from './StatsDetailPanel.jsx';
import { OverviewCharts } from './OverviewCharts.jsx';

export function OverviewSection({
  stats,
  allProducts,
  recentMovements,
  activeStatCard,
  onSelectStatCard,
  onRestock,
  onNavigate,
}) {
  const recent = recentMovements.slice(0, 6);

  return (
    <>
      <StatsCards
        stats={stats}
        activeCard={activeStatCard}
        onSelectCard={onSelectStatCard}
      />

      <StatsDetailPanel
        activeCard={activeStatCard}
        products={allProducts}
        onClose={() => onSelectStatCard(null)}
        onRestock={onRestock}
      />

      <OverviewCharts allProducts={allProducts} movements={recentMovements} />

      <section className="panel">
        <div className="detail-panel-header">
          <h2>Recent Stock Activity</h2>
          <button
            type="button"
            className="link-btn"
            style={{ fontSize: '0.85rem' }}
            onClick={() => onNavigate('movements')}
          >
            View all →
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="empty-state">No stock movements recorded yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Stock Change</th>
                  <th>Note</th>
                  <th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((m) => (
                  <tr key={m._id}>
                    <td>
                      <strong>{m.product?.name || 'Deleted Product'}</strong>
                    </td>
                    <td>
                      {m.product?.sku ? (
                        <span className="sku-code">{m.product.sku}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${m.type === 'IN' ? 'badge-success' : 'badge-danger'}`}
                      >
                        {m.type === 'IN' ? 'Stock In' : 'Stock Out'}
                      </span>
                    </td>
                    <td>
                      <strong>{m.type === 'IN' ? `+${m.quantity}` : `−${m.quantity}`}</strong>
                    </td>
                    <td>
                      {m.previousQty} → <strong>{m.newQty}</strong> units
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{m.note || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
