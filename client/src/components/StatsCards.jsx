export function StatsCards({ stats }) {
  const formattedValue = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(stats.totalValue || 0);

  return (
    <section className="stats-grid" aria-label="Inventory summary">
      <div className="stat-card">
        <div className="stat-label">Total SKUs</div>
        <div className="stat-value">{stats.totalSKUs}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Total Units</div>
        <div className="stat-value">{stats.totalUnits}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Inventory Value</div>
        <div className="stat-value">{formattedValue}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Low / Out of Stock</div>
        <div className={`stat-value ${stats.outOfStockCount > 0 ? 'danger' : stats.lowStockCount > 0 ? 'warn' : ''}`}>
          {stats.lowStockCount} low · {stats.outOfStockCount} out
        </div>
      </div>
    </section>
  );
}
