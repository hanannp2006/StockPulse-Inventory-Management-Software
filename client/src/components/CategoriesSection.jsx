import { exportToCsv } from '../utils/csv.js';

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function CategoriesSection({ products, onSelectCategory }) {
  const categoryMap = new Map();

  for (const p of products) {
    const key = p.category || 'Uncategorized';
    const current = categoryMap.get(key) || {
      category: key,
      skuCount: 0,
      totalUnits: 0,
      totalValue: 0,
      alertCount: 0,
    };
    current.skuCount += 1;
    current.totalUnits += p.quantity;
    current.totalValue += p.quantity * p.unitPrice;
    if (p.quantity === 0 || p.quantity <= p.minStock) {
      current.alertCount += 1;
    }
    categoryMap.set(key, current);
  }

  const rows = Array.from(categoryMap.values()).sort((a, b) => b.totalValue - a.totalValue);

  function handleExport() {
    exportToCsv(
      'stockpulse-categories.csv',
      ['Category', 'SKUs', 'Total Units', 'Total Value (INR)', 'Low/Out Alerts'],
      rows.map((r) => [r.category, r.skuCount, r.totalUnits, r.totalValue.toFixed(2), r.alertCount])
    );
  }

  return (
    <section className="panel">
      <div className="detail-panel-header">
        <h2>Category Breakdown ({rows.length})</h2>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleExport}
          disabled={rows.length === 0}
        >
          Export CSV
        </button>
      </div>
      {rows.length === 0 ? (
        <div className="empty-state">Add products to see category analytics.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>SKUs</th>
                <th>Total Units</th>
                <th>Total Value</th>
                <th>Alerts</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.category}>
                  <td>
                    <strong>{r.category}</strong>
                  </td>
                  <td>{r.skuCount}</td>
                  <td>{r.totalUnits}</td>
                  <td>{formatINR(r.totalValue)}</td>
                  <td>
                    {r.alertCount > 0 ? (
                      <span className="badge badge-warning">{r.alertCount} needing attention</span>
                    ) : (
                      <span className="badge badge-success">Healthy</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onSelectCategory(r.category)}
                    >
                      View Products →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
