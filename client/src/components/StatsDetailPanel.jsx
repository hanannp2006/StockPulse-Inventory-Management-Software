function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

function VerticalBarChart({ items, valueClass = '', formatTick }) {
  const maxVal = Math.max(...items.map((item) => item.rawValue), 1);
  const ticks = [maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0];

  return (
    <div className="vchart-wrap">
      <div className="vchart-yaxis" aria-hidden="true">
        {ticks.map((t, idx) => (
          <span key={idx}>{formatTick(t)}</span>
        ))}
      </div>

      <div className="vchart-scroll">
        <div className="vchart-plot">
          {items.map((item) => {
            const pct = item.rawValue > 0 ? Math.max((item.rawValue / maxVal) * 100, 4) : 0;
            return (
              <div className="vbar-col" key={item.id}>
                <div
                  className={`vbar-fill ${valueClass}`}
                  style={{ height: `${pct}%` }}
                >
                  <div className="vbar-tooltip">
                    <span>{item.name}</span>
                    <strong>{item.formattedValue}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="vchart-xaxis">
          {items.map((item) => (
            <div className="vbar-xlabel-wrap" key={item.id}>
              <span className="vbar-xlabel">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StatsDetailPanel({ activeCard, products, onClose, onRestock }) {
  if (!activeCard) return null;

  if (activeCard === 'units') {
    const items = [...products]
      .sort((a, b) => b.quantity - a.quantity)
      .map((p) => ({
        id: p._id,
        name: p.name,
        rawValue: p.quantity,
        formattedValue: `${p.quantity} units`,
      }));

    return (
      <section className="detail-panel" aria-label="Units by product chart">
        <div className="detail-panel-header">
          <h2>Units per Product</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕ Close
          </button>
        </div>
        <div className="detail-panel-body">
          {items.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No products added yet.</p>
          ) : (
            <VerticalBarChart items={items} formatTick={(t) => Math.round(t)} />
          )}
        </div>
      </section>
    );
  }

  if (activeCard === 'value') {
    const items = [...products]
      .map((p) => {
        const total = p.quantity * p.unitPrice;
        return {
          id: p._id,
          name: p.name,
          rawValue: total,
          formattedValue: formatINR(total),
        };
      })
      .sort((a, b) => b.rawValue - a.rawValue);

    return (
      <section className="detail-panel" aria-label="Inventory value by product chart">
        <div className="detail-panel-header">
          <h2>Total Inventory Value per Product</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕ Close
          </button>
        </div>
        <div className="detail-panel-body">
          {items.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No products added yet.</p>
          ) : (
            <VerticalBarChart
              items={items}
              valueClass="value-fill"
              formatTick={(t) => `₹${Math.round(t)}`}
            />
          )}
        </div>
      </section>
    );
  }

  if (activeCard === 'alerts') {
    const alertItems = products
      .filter((p) => p.quantity === 0 || p.quantity <= p.minStock)
      .sort((a, b) => a.quantity - b.quantity);

    return (
      <section className="detail-panel" aria-label="Low and out of stock items">
        <div className="detail-panel-header">
          <h2>Low Stock & Out of Stock Items ({alertItems.length})</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕ Close
          </button>
        </div>
        <div className="detail-panel-body">
          {alertItems.length === 0 ? (
            <p style={{ color: 'var(--success)' }}>All products are well stocked!</p>
          ) : (
            <div className="alert-items-list">
              {alertItems.map((p) => (
                <div className="alert-item-row" key={p._id}>
                  <div>
                    <strong>{p.name}</strong>{' '}
                    <span className="sku-code">{p.sku}</span>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Current: <strong>{p.quantity}</strong> · Min threshold: {p.minStock}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    {p.quantity === 0 ? (
                      <span className="badge badge-danger">Out of Stock</span>
                    ) : (
                      <span className="badge badge-warning">Low Stock</span>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onRestock(p)}
                    >
                      Restock
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return null;
}
