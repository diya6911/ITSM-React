import { useEffect, useRef, useState } from 'react';

export default function Topbar({
  collapsed,
  user,
  onGlobalSearch,
  onShowToast,
  onQuickCreate,
  onOpenProfile,
  onLogout,
}) {
  const [searchValue, setSearchValue] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const profileWrapRef = useRef(null);

  useEffect(() => {
    const handleDocumentClick = (e) => {
      if (
        profileWrapRef.current &&
        !profileWrapRef.current.contains(e.target)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      onGlobalSearch(searchValue.trim());
    }
  };

  return (
    <header className={`topbar${collapsed ? ' sidebar-small' : ''}`}>
      <div className="topsearch">
        ⌕{' '}
        <input
          id="globalSearch"
          placeholder="Search tickets, requests or knowledge base..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={handleSearchKeyDown}
        />
      </div>

      <div className="top-actions">
        <button
          type="button"
          className="iconbtn"
          onClick={() => onShowToast('You are all caught up!')}
          aria-label="Notifications"
        >
          ♧<span className="bubble">3</span>
        </button>

        <button
          type="button"
          className="iconbtn"
          onClick={onQuickCreate}
          title="Raise Request"
          aria-label="Raise Request"
        >
          ＋
        </button>

        <div className="profile-menu-wrap" ref={profileWrapRef}>
          <button
            type="button"
            className="iconbtn"
            id="profileToggle"
            onClick={(e) => {
              e.stopPropagation();
              setProfileOpen((prev) => !prev);
            }}
            title="Profile"
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
          >
            ♙
          </button>

          <div
            className={`profile-dropdown${profileOpen ? ' open' : ''}`}
            id="profileDropdown"
          >
            <div className="profile-drop-user">
              <b>{user?.displayName || user?.name || ''}</b>
              <small>{user?.email || ''}</small>
            </div>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onOpenProfile();
              }}
            >
              My Profile
            </button>
            <button
              type="button"
              className="drop-logout"
              onClick={() => {
                setProfileOpen(false);
                onLogout();
              }}
            >
              ↪ &nbsp; Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
