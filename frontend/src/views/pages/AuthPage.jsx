import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateSignUpForm } from '../../models/authModel';
import { useAuth } from '../../controllers/useAuth.jsx';
import { SignInModal } from '../components/SignInModal';

export function AuthPage() {
  const { signUp, signIn } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [mail, setMail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  async function handleSignUp(event) {
    event.preventDefault();
    setServerError('');

    const validationErrors = validateSignUpForm({ name, mail, password });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await signUp({ name, mail, password });
      navigate('/');
    } catch (err) {
      setServerError(err.message || 'Could not create account.');
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignIn(credentials) {
    await signIn(credentials);
    navigate('/');
  }

  return (
    <main className="grid grid--no-border">
      <div className="main">
        <p className="eyebrow">Account Access</p>
        <h1>Create your ZappyLink account.</h1>
        <p className="lead">
          Sign up to shorten URLs with Base62, Base64, Base58, or Base85 and track click counts.
          Protected by a Caffeine rate limiter.
        </p>

        <form className="panel form-stack" onSubmit={handleSignUp} noValidate>
          {serverError && (
            <div className="banner banner--error" role="alert">
              <strong>Error:</strong> {serverError}
            </div>
          )}

          <div className="field">
            <label className="field__label" htmlFor="signup-name">
              Name
            </label>
            <input
              id="signup-name"
              className="field__input"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
              required
            />
            {fieldErrors.name && <span className="field__error">{fieldErrors.name}</span>}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="signup-email">
              Email
            </label>
            <input
              id="signup-email"
              className="field__input"
              type="email"
              autoComplete="email"
              value={mail}
              onChange={(e) => setMail(e.target.value)}
              placeholder="alex@example.com"
              required
            />
            {fieldErrors.mail && <span className="field__error">{fieldErrors.mail}</span>}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="signup-password">
              Password
            </label>
            <input
              id="signup-password"
              className="field__input"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters with letters & numbers"
              required
            />
            <span className="field__hint">
              Hashed securely with BCrypt before storage.
            </span>
            {fieldErrors.password && <span className="field__error">{fieldErrors.password}</span>}
          </div>

          <button type="submit" className="button button--full" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Submit'}
          </button>

          <div style={{ textAlign: 'center', paddingTop: '0.25rem' }}>
            <button
              type="button"
              className="link-button"
              onClick={() => setSignInOpen(true)}
            >
              Signin
            </button>
          </div>
        </form>
      </div>

      <aside className="aside">
        <p className="eyebrow">System Specs</p>
        <h3>Security &amp; Architecture</h3>
        <ul className="spec-list">
          <li className="spec-list__item">
            <span className="spec-list__key">Account ID</span>
            <span>7-char alphanumeric</span>
          </li>
          <li className="spec-list__item">
            <span className="spec-list__key">Password</span>
            <span>BCrypt salted hash</span>
          </li>
          <li className="spec-list__item">
            <span className="spec-list__key">Rate Limit</span>
            <span>60 req / min / IP</span>
          </li>
          <li className="spec-list__item">
            <span className="spec-list__key">SQL Safety</span>
            <span>Parameterized JPA</span>
          </li>
        </ul>
      </aside>

      <SignInModal
        isOpen={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSubmit={handleSignIn}
      />
    </main>
  );
}
