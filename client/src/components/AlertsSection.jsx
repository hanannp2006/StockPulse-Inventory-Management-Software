export function AlertsSection({ products, onRestock }) {
  const alertItems = products
    .filter((p) => p.quantity === 0 || p.quantity <= p.minStock)
    .sort((a, b) => a.quantity - b.quantity);

  return (
    <section className="panel">
      <div className="detail-panel-header">
        <h2>Items Needing Attention ({alertItems.length})</h2>
      </div>
      {alertItems.length === 0 ? (
        <div className="empty-state" style={{ color: 'var(--success)' }}>
          All products are well stocked above their minimum thresholds!
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Category</th>
                <th>Current Qty</th>
                <th>Min Threshold</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {alertItems.map((p) => (
                <tr key={p._id}>
                  <td>
                    <span className="sku-code">{p.sku}</span>
                  </td>
                  <td>
                    <strong>{p.name}</strong>
                    {p.supplier && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {p.supplier}
                      </div>
                    )}
                  </td>
                  <td>{p.category}</td>
                  <td>
                    <strong>{p.quantity}</strong>
                  </td>
                  <td>{p.minStock}</td>
                  <td>
                    {p.quantity === 0 ? (
                      <span className="badge badge-danger">Out of Stock</span>
                    ) : (
                      <span className="badge badge-warning">Low Stock</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onRestock(p)}
                    >
                      Restock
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
