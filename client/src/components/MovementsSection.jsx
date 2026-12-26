import { useMemo, useState } from 'react';
import { exportToCsv } from '../utils/csv.js';

export function MovementsSection({ movements }) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== 'all' && m.type !== typeFilter) return false;
      if (!q) return true;
      const name = m.product?.name?.toLowerCase() || '';
      const sku = m.product?.sku?.toLowerCase() || '';
      const note = m.note?.toLowerCase() || '';
      return name.includes(q) || sku.includes(q) || note.includes(q);
    });
  }, [movements, typeFilter, search]);

  function handleExport() {
    const headers = ['Date', 'SKU', 'Product', 'Type', 'Quantity', 'Previous Qty', 'New Qty', 'Note'];
    const rows = filtered.map((m) => [
      new Date(m.createdAt).toLocaleString(),
      m.product?.sku || 'N/A',
      m.product?.name || 'Deleted Product',
      m.type,
      m.quantity,
      m.previousQty,
      m.newQty,
      m.note || '',
    ]);
    exportToCsv('stockpulse-movements.csv', headers, rows);
  }

  return (
    <section className="panel">
      <div className="toolbar">
        <input
          className="form-control search-input"
          placeholder="Search by product name, SKU, or note..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-control filter-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="IN">Stock In (+)</option>
          <option value="OUT">Stock Out (−)</option>
        </select>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleExport}
          disabled={filtered.length === 0}
        >
          Export CSV
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">No stock movements match your filter.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Product</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Change</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m._id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {new Date(m.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <strong>{m.product?.name || 'Deleted Product'}</strong>
                    {m.product?.sku && (
                      <div>
                        <span className="sku-code">{m.product.sku}</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${m.type === 'IN' ? 'badge-success' : 'badge-danger'}`}>
                      {m.type === 'IN' ? 'Stock In' : 'Stock Out'}
                    </span>
                  </td>
                  <td>
                    <strong>{m.type === 'IN' ? `+${m.quantity}` : `−${m.quantity}`}</strong>
                  </td>
                  <td>
                    {m.previousQty} → <strong>{m.newQty}</strong>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{m.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
