import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell({ user, onLogout, onShowToast, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [requestMenuOpen, setRequestMenuOpen] = useState(false);

  useEffect(() => {
    if (
      location.pathname === '/create' ||
      location.pathname === '/mytickets'
    ) {
      setRequestMenuOpen(true);
    }
  }, [location.pathname]);

  const handleGlobalSearch = (query) => {
    if (
      /wifi|laptop|keyboard|mouse|charging|printer|memory|slow|respond|network|operating system|best practice/i.test(
        query
      )
    ) {
      navigate('/knowledge', { state: { searchQuery: query } });
    } else {
      navigate('/mytickets', { state: { searchQuery: query } });
    }
  };

  return (
    <div className="app" id="app" style={{ display: 'block' }}>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        activePath={location.pathname}
        requestMenuOpen={requestMenuOpen}
        onToggleRequestMenu={() => setRequestMenuOpen((prev) => !prev)}
        onNavigate={(path) => navigate(path)}
      />

      <Topbar
        collapsed={sidebarCollapsed}
        user={user}
        onGlobalSearch={handleGlobalSearch}
        onShowToast={onShowToast}
        onQuickCreate={() => navigate('/create')}
        onOpenProfile={() => navigate('/profile')}
        onLogout={onLogout}
      />

      <main
        className={`content${sidebarCollapsed ? ' sidebar-small' : ''}`}
        id="main"
      >
        {children}
      </main>
    </div>
  );
}
