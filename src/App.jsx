import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import AppShell from './components/AppShell';
import Toast from './components/Toast';
import { AppDataProvider } from './context/AppDataContext';
import { DEMO_USER } from './data/constants';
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

const AUTH_STORAGE_KEY = 'ihelpdeskAuthenticated';

function readSessionAuth() {
  try {
    return sessionStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(readSessionAuth);
  const [initialPassword, setInitialPassword] = useState('demo123');
  const [authError, setAuthError] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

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

  const handleSignIn = useCallback(() => {
    try {
      sessionStorage.setItem(AUTH_STORAGE_KEY, 'true');
      setAuthError('');
      setIsAuthenticated(true);
      navigate('/dashboard');
    } catch (err) {
      console.error('Sign-in failed:', err);
      try {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // Ignore storage cleanup error
      }
      setIsAuthenticated(false);
      setAuthError(
        'Unable to open the workspace. Please refresh the page and try again.'
      );
    }
  }, [navigate]);

  const handleLogout = useCallback(() => {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup error
    }
    setIsAuthenticated(false);
    setInitialPassword('');
    setAuthError('');
    navigate('/login');
    window.scrollTo(0, 0);
  }, [navigate]);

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
                defaultEmail={DEMO_USER.email}
                initialPassword={initialPassword}
                authError={authError}
                onSignIn={handleSignIn}
                onMicrosoftSignIn={handleSignIn}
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
                  user={DEMO_USER}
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
                    <Route path="create" element={<CreateRequestPage onShowToast={showToast} />} />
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

