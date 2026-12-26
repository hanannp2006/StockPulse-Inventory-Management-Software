import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';

function AppContent() {
  const { user, loading } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem('stockpulse_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('stockpulse_theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  if (loading) {
    return (
      <div className="auth-wrapper">
        <p style={{ color: 'var(--text-muted)' }}>Loading StockPulse...</p>
      </div>
    );
  }

  return user ? <DashboardPage theme={theme} onToggleTheme={toggleTheme} /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
