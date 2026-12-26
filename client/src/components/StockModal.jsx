import { useState } from 'react';

export function StockModal({ product, onClose, onAdjust }) {
  const [type, setType] = useState('IN');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const qtyNum = Number(quantity) || 0;
  const projectedQty = type === 'IN' ? product.quantity + qtyNum : product.quantity - qtyNum;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (qtyNum < 1 || !Number.isInteger(qtyNum)) {
      setError('Adjustment quantity must be a whole number of at least 1.');
      return;
    }

    if (projectedQty < 0) {
      setError(`Cannot remove ${qtyNum} units when only ${product.quantity} are in stock.`);
      return;
    }

    setSubmitting(true);
    try {
      await onAdjust(product._id, { type, quantity: qtyNum, note: note.trim() });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>Adjust Stock — {product.name}</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <p style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              SKU: <span className="sku-code">{product.sku}</span> · Current Stock:{' '}
              <strong>{product.quantity}</strong> · Projected:{' '}
              <strong style={{ color: projectedQty < 0 ? 'var(--danger)' : 'var(--text)' }}>
                {projectedQty}
              </strong>
            </p>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="adjust-type">Movement Type</label>
                <select
                  id="adjust-type"
                  className="form-control"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="IN">Stock In (+)</option>
                  <option value="OUT">Stock Out (−)</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="adjust-qty">Quantity</label>
                <input
                  id="adjust-qty"
                  type="number"
                  min="1"
                  className="form-control"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="adjust-note">Reason / Reference Note</label>
              <input
                id="adjust-note"
                className="form-control"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Restock PO #204 or Order #108"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Updating...' : 'Confirm Adjustment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
