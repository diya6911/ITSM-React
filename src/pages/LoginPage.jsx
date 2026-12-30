import { useState } from 'react';
import itsmLogo from '../assets/itsm-logo.png';
import teamPhoto from '../assets/team-photo.jpg';

export default function LoginPage({ onSignIn, onRegister, onShowToast }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('EMPLOYEE');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (mode === 'register') {
      if (!firstName.trim() || !lastName.trim()) {
        setError('Please enter your first name and last name.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await onSignIn({ email: trimmedEmail, password, rememberMe });
      } else {
        await onRegister({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: trimmedEmail,
          password,
          role,
        });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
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
            Raise requests, track progress and get the help you need — all in one place.
          </p>

          <div className="feature-row">
            <div className="feature">Quick Support</div>
            <div className="feature">Track Requests</div>
            <div className="feature">Access Knowledge</div>
            <div className="feature">Stay Secure</div>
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

          <h2>{mode === 'signin' ? 'Welcome Back!' : 'Create your account'}</h2>
          <p>
            {mode === 'signin'
              ? 'Sign in to continue to your account'
              : 'Set up your account to start using iHelpDesk'}
          </p>

          <div className="filters" style={{ display: 'flex', gap: '8px', margin: '14px 0' }}>
            <button
              type="button"
              className={`filter ${mode === 'signin' ? 'active' : ''}`}
              onClick={() => switchMode('signin')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`filter ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </div>

          <form id="loginForm" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div style={{ display: 'grid', gap: '10px', marginBottom: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <input
                    className="field"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    required
                  />
                  <input
                    className="field"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="family-name"
                    required
                  />
                </div>
                <select
                  className="field"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  aria-label="Account role"
                >
                  <option value="EMPLOYEE">Employee</option>
                  <option value="AGENT">Agent</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            )}

            <div style={{ display: 'grid', gap: '12px' }}>
              <input
                className="field"
                id="email"
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="email"
                required
              />
              <input
                className="field"
                id="password"
                type="password"
                placeholder={mode === 'register' ? 'Password (min 8 characters)' : 'Password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                required
              />
              {mode === 'register' && (
                <input
                  className="field"
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  autoComplete="new-password"
                  required
                />
              )}
            </div>

            {mode === 'signin' && (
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
                    onShowToast('Please contact your IT administrator to reset your password.')
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onShowToast('Please contact your IT administrator to reset your password.');
                    }
                  }}
                >
                  Forgot Password?
                </a>
              </div>
            )}

            <button className="primary full" type="submit" disabled={submitting} style={{ marginTop: '14px' }}>
              {submitting
                ? mode === 'signin'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          {error && (
            <div
              id="loginError"
              role="alert"
              style={{ color: '#c03939', fontSize: '12px', marginTop: '10px' }}
            >
              {error}
            </div>
          )}

          <div className="login-footer">
            Need Help? Contact{' '}
            <a
              className="link"
              role="button"
              tabIndex={0}
              onClick={() => onShowToast('Contact IT Support at support@ditserv.com')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onShowToast('Contact IT Support at support@ditserv.com');
                }
              }}
            >
              IT Support
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
