import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import AppShell from './components/AppShell';
import Toast from './components/Toast';
import { AppDataProvider } from './context/AppDataContext';
import ApprovalsPage from './pages/ApprovalsPage';
import CMDBPage from './pages/CMDBPage';
import CreateRequestPage from './pages/CreateRequestPage';
import DashboardPage from './pages/DashboardPage';
import DirectoryPage from './pages/DirectoryPage';
import FeedbackPage from './pages/FeedbackPage';
import HelpPage from './pages/HelpPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';
import LastLoginPage from './pages/LastLoginPage';
import LoginPage from './pages/LoginPage';
import MyRequestsPage from './pages/MyRequestsPage';
import NoticeboardPage from './pages/NoticeboardPage';
import ProfilePage from './pages/ProfilePage';
import ReportsPage from './pages/ReportsPage';
import TicketListPage from './pages/TicketListPage';

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body || {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export default function App() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.user) setCurrentUser(data.user);
        }
      } catch {
        // API not reachable yet; user will see login screen
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2800);
  }, []);

  const handleSignIn = useCallback(
    async (credentials) => {
      const data = await postJson('/api/auth/login', credentials);
      setCurrentUser(data.user);
      navigate('/dashboard');
    },
    [navigate]
  );

  const handleRegister = useCallback(
    async (formData) => {
      const data = await postJson('/api/auth/register', formData);
      setCurrentUser(data.user);
      navigate('/dashboard');
    },
    [navigate]
  );

  const handleLogout = useCallback(async () => {
    try {
      await postJson('/api/auth/logout');
    } catch {
      // Clear local session state even if logout request fails
    }
    setCurrentUser(null);
    navigate('/login');
    window.scrollTo(0, 0);
  }, [navigate]);

  if (checkingAuth) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#607397',
          fontSize: '14px',
        }}
      >
        Checking session...
      </div>
    );
  }

  const isAuthenticated = Boolean(currentUser);

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage
                onSignIn={handleSignIn}
                onRegister={handleRegister}
                onShowToast={showToast}
              />
            )
          }
        />

        <Route
          path="/"
          element={
            <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
          }
        />

        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <AppDataProvider>
                <AppShell
                  user={currentUser}
                  onLogout={handleLogout}
                  onShowToast={showToast}
                >
                  <Routes>
                    <Route
                      path="dashboard"
                      element={<DashboardPage onShowToast={showToast} />}
                    />
                    <Route path="ticketlist" element={<TicketListPage />} />
                    <Route path="cmdb" element={<CMDBPage />} />
                    <Route
                      path="create"
                      element={
                        <CreateRequestPage
                          onShowToast={showToast}
                          user={currentUser}
                        />
                      }
                    />
                    <Route path="mytickets" element={<MyRequestsPage />} />
                    <Route path="approvals" element={<ApprovalsPage />} />
                    <Route path="feedback" element={<FeedbackPage />} />
                    <Route path="knowledge" element={<KnowledgeBasePage />} />
                    <Route path="lastlogin" element={<LastLoginPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="notice" element={<NoticeboardPage />} />
                    <Route path="reports" element={<ReportsPage />} />
                    <Route path="directory" element={<DirectoryPage />} />
                    <Route path="help" element={<HelpPage />} />
                    <Route
                      path="*"
                      element={<Navigate to="/dashboard" replace />}
                    />
                  </Routes>
                </AppShell>
              </AppDataProvider>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>

      <Toast message={toastMessage} />
    </>
  );
}
