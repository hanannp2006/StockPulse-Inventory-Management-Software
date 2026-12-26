import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';

export function HistoryModal({ product, onClose }) {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/api/products/${product._id}/movements`)
      .then((data) => setMovements(data.movements))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [product._id]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>Stock History — {product.name}</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          {loading ? (
            <p style={{ color: 'var(--text-muted)' }}>Loading movement history...</p>
          ) : movements.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No stock movements recorded yet.</p>
          ) : (
            <div className="movement-list">
              {movements.map((m) => (
                <div className="movement-item" key={m._id}>
                  <div>
                    <span className={`badge ${m.type === 'IN' ? 'badge-success' : 'badge-danger'}`}>
                      {m.type === 'IN' ? `+${m.quantity} IN` : `−${m.quantity} OUT`}
                    </span>
                    <div className="movement-meta">
                      {m.previousQty} → <strong>{m.newQty}</strong> units
                      {m.note ? ` · ${m.note}` : ''}
                    </div>
                  </div>
                  <div className="movement-meta">
                    {new Date(m.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
