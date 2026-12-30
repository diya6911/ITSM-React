import itsmLogo from '../assets/itsm-logo.png';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  activePath,
  requestMenuOpen,
  onToggleRequestMenu,
  onNavigate,
}) {
  const isActive = (key) => {
    if (key === 'knowledge' && activePath.startsWith('/knowledge')) return true;
    if (key === 'cmdb' && activePath.startsWith('/cmdb')) return true;
    return activePath === `/${key}`;
  };

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`} id="sidebar">
      <div className="side-brand">
        <div className="brand">
          <img
            className="brandmark-img"
            src={itsmLogo}
            alt="iHelpDesk IT support logo"
          />
          <span>iHelpDesk</span>
        </div>
        <button
          type="button"
          className="collapse-btn"
          id="sidebarToggle"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          ‹
        </button>
      </div>

      <div className="side-label">WORKSPACE</div>

      <nav className="nav">
        <button
          type="button"
          data-page="dashboard"
          data-tip="Dashboard"
          className={isActive('dashboard') ? 'active' : ''}
          onClick={() => onNavigate('/dashboard')}
        >
          <span>▦</span>
          <span className="navtext">Dashboard</span>
        </button>

        <button
          type="button"
          data-page="cmdb"
          data-tip="CMDB"
          className={isActive('cmdb') ? 'active' : ''}
          onClick={() => onNavigate('/cmdb')}
        >
          <span>▤</span>
          <span className="navtext">CMDB</span>
        </button>

        <button
          type="button"
          className={`nav-parent${requestMenuOpen ? ' open' : ''}`}
          data-tip="Request"
          onClick={onToggleRequestMenu}
          aria-expanded={requestMenuOpen}
        >
          <span>▤</span>
          <span className="navtext">Request</span>
          <span className="navchev">⌄</span>
        </button>

        <div
          className={`nav-submenu${requestMenuOpen ? ' open' : ''}`}
          id="ticketSubmenu"
        >
          <button
            type="button"
            data-page="create"
            data-tip="Raise Request"
            className={isActive('create') ? 'active' : ''}
            onClick={() => onNavigate('/create')}
          >
            <span>＋</span>
            <span className="navtext">Raise Request</span>
          </button>
          <button
            type="button"
            data-page="mytickets"
            data-tip="My Requests"
            className={isActive('mytickets') ? 'active' : ''}
            onClick={() => onNavigate('/mytickets')}
          >
            <span>◫</span>
            <span className="navtext">My Requests</span>
          </button>
        </div>

        <button
          type="button"
          data-page="approvals"
          data-tip="Approvals"
          className={isActive('approvals') ? 'active' : ''}
          onClick={() => onNavigate('/approvals')}
        >
          <span>✓</span>
          <span className="navtext">Approvals</span>
        </button>

        <button
          type="button"
          data-page="feedback"
          data-tip="Feedback"
          className={isActive('feedback') ? 'active' : ''}
          onClick={() => onNavigate('/feedback')}
        >
          <span>☆</span>
          <span className="navtext">Feedback</span>
        </button>

        <button
          type="button"
          data-page="knowledge"
          data-tip="Knowledge Base"
          className={isActive('knowledge') ? 'active' : ''}
          onClick={() => onNavigate('/knowledge')}
        >
          <span>▣</span>
          <span className="navtext">Knowledge Base</span>
        </button>

        <button
          type="button"
          data-page="lastlogin"
          data-tip="Last Login"
          className={isActive('lastlogin') ? 'active' : ''}
          onClick={() => onNavigate('/lastlogin')}
        >
          <span>◷</span>
          <span className="navtext">Last Login</span>
        </button>
      </nav>

      <div className="side-help">
        ☏ &nbsp; <b>Need Help?</b>
        <br />
        Contact Support →
      </div>
    </aside>
  );
}
