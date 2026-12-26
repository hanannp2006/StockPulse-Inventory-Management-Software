export function SettingsSection({ user, theme, onToggleTheme, stats }) {
  return (
    <div className="overview-grid">
      <section className="panel">
        <div className="detail-panel-header">
          <h2>Account Profile</h2>
        </div>
        <div className="detail-panel-body">
          <div className="form-group">
            <label>Name</label>
            <input className="form-control" value={user?.name || ''} disabled />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Email</label>
            <input className="form-control" value={user?.email || ''} disabled />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="detail-panel-header">
          <h2>Appearance & Workspace</h2>
        </div>
        <div className="detail-panel-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '1.25rem',
            }}
          >
            <div>
              <strong>Theme Mode</strong>
              <div className="movement-meta">
                Currently using {theme === 'dark' ? 'Dark' : 'Light'} mode
              </div>
            </div>
            <button type="button" className="btn btn-secondary" onClick={onToggleTheme}>
              {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </button>
          </div>

          <div className="movement-meta" style={{ fontSize: '0.86rem' }}>
            Tracking <strong>{stats.totalSKUs}</strong> SKUs across{' '}
            <strong>{stats.categories.length}</strong> categories.
          </div>
        </div>
      </section>
    </div>
  );
}
