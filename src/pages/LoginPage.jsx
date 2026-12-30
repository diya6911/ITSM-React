import { useEffect, useState } from 'react';
import itsmLogo from '../assets/itsm-logo.png';
import teamPhoto from '../assets/team-photo.jpg';

export default function LoginPage({
  defaultEmail = 'diya@ditserv.com',
  initialPassword = 'demo123',
  authError = '',
  onSignIn,
  onMicrosoftSignIn,
  onShowToast,
}) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState(initialPassword);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState(authError);

  useEffect(() => {
    setEmail(defaultEmail);
    setPassword(initialPassword);
  }, [defaultEmail, initialPassword]);

  useEffect(() => {
    setError(authError);
  }, [authError]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (
      trimmedEmail.toLowerCase() !== 'diya@ditserv.com' ||
      password !== 'demo123'
    ) {
      setError('Invalid credentials. Use demo access: diya@ditserv.com / demo123.');
      return;
    }

    setError('');
    onSignIn();
  };

  const handleLinkKeyDown = (callback) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      callback();
    }
  };

  return (
    <section className="login" id="loginScreen">
      <div className="login-left">
        <div className="brand">
          <img
            className="brandmark-img"
            src={itsmLogo}
            alt="iHelpDesk IT support logo"
          />
          <span>iHelpDesk</span>
        </div>

        <div className="login-copy">
          <div className="eyebrow">IT service management portal</div>
          <h1>
            Smarter IT Support.
            <br />
            A More Productive <span>You.</span>
          </h1>
          <p>
            Raise requests, track progress and get the help you need — all in
            one place.
          </p>

          <div className="feature-row">
            <div className="feature">
              <i>ϟ</i>Quick Support
            </div>
            <div className="feature">
              <i>▥</i>Track Requests
            </div>
            <div className="feature">
              <i>▣</i>Access Knowledge
            </div>
            <div className="feature">
              <i>⬡</i>Stay Secure
            </div>
          </div>

          <div className="statusline">
            <b className="green">●</b>
            <b>All Systems Operational</b>
            <span>│</span>
            <span>Last Updated: 17 Nov 2026, 09:30</span>
          </div>
        </div>
      </div>

      <img
        className="login-photo"
        src={teamPhoto}
        alt="Team collaborating in an office"
      />

      <div className="login-panel-wrap">
        <div className="login-panel">
          <div className="brand">
            <img
              className="brandmark-img"
              src={itsmLogo}
              alt="iHelpDesk IT support logo"
            />
            <span>iHelpDesk</span>
          </div>

          <h2>Welcome Back!</h2>
          <p>Sign in to continue to your account</p>

          <div
            style={{
              fontSize: '12px',
              color: '#607397',
              background: '#f2f6ff',
              border: '1px solid #e1e9fa',
              borderRadius: '9px',
              padding: '9px 11px',
              margin: '-10px 0 14px',
            }}
          >
            Demo access: <b>diya@ditserv.com</b> &nbsp;·&nbsp; Password:{' '}
            <b>demo123</b>
          </div>

          <form id="loginForm" onSubmit={handleSubmit}>
            <input
              className="field"
              id="email"
              placeholder="♙  Email Address / Username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              required
            />
            <input
              className="field"
              id="password"
              type="password"
              placeholder="▣  Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              required
            />
            <div className="login-actions">
              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />{' '}
                Remember Me
              </label>
              <a
                className="link"
                role="button"
                tabIndex={0}
                onClick={() =>
                  onShowToast(
                    'Password reset instructions would be sent to your registered email.'
                  )
                }
                onKeyDown={handleLinkKeyDown(() =>
                  onShowToast(
                    'Password reset instructions would be sent to your registered email.'
                  )
                )}
              >
                Forgot Password?
              </a>
            </div>
            <button className="primary full" type="submit">
              ➜ &nbsp; Sign In
            </button>
          </form>

          <div
            id="loginError"
            role="alert"
            style={{ color: '#c03939', fontSize: '12px', marginTop: '10px' }}
          >
            {error}
          </div>

          <div className="login-or">
            ────────── &nbsp; or &nbsp; ──────────
          </div>

          <button
            type="button"
            className="outline full"
            onClick={() => {
              setError('');
              onMicrosoftSignIn();
            }}
          >
            ▦ &nbsp; Sign in with Microsoft
          </button>

          <div className="login-footer">
            ☏ &nbsp; Need Help? Contact{' '}
            <a
              className="link"
              role="button"
              tabIndex={0}
              onClick={() =>
                onShowToast('Contact IT Support at support@ditserv.com')
              }
              onKeyDown={handleLinkKeyDown(() =>
                onShowToast('Contact IT Support at support@ditserv.com')
              )}
            >
              IT Support
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
