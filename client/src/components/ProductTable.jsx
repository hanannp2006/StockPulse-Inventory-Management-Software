function getStatusBadge(product) {
  if (product.quantity === 0) {
    return <span className="badge badge-danger">Out of Stock</span>;
  }
  if (product.quantity <= product.minStock) {
    return <span className="badge badge-warning">Low Stock</span>;
  }
  return <span className="badge badge-success">In Stock</span>;
}

export function ProductTable({ products, onEdit, onAdjust, onHistory, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>No products match your current filters.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>SKU</th>
            <th>Product</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product._id}>
              <td>
                <span className="sku-code">{product.sku}</span>
              </td>
              <td>
                <strong>{product.name}</strong>
                {product.supplier && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {product.supplier}
                  </div>
                )}
              </td>
              <td>{product.category}</td>
              <td>
                <strong>{product.quantity}</strong>{' '}
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  (min {product.minStock})
                </span>
              </td>
              <td>₹{Number(product.unitPrice).toFixed(2)}</td>
              <td>{getStatusBadge(product)}</td>
              <td>
                <div className="actions-cell">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onAdjust(product)}
                  >
                    Stock ±
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onHistory(product)}
                  >
                    History
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEdit(product)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDelete(product)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
