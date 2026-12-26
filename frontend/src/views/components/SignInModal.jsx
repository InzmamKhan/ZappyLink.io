import { useState } from 'react';

export function SignInModal({ isOpen, onClose, onSubmit }) {
  const [nameOrMail, setNameOrMail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!nameOrMail.trim() || !password) {
      setError('Please enter both your name/email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ nameOrMail, password });
      setNameOrMail('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(err.message || 'Either password is incorrect or account was not found.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="modal">
        <div className="modal__header">
          <div>
            <p className="eyebrow">Authentication</p>
            <h2 id="signin-modal-title">Sign in</h2>
          </div>
          <button
            type="button"
            className="button button--outline button--small"
            onClick={onClose}
            aria-label="Close sign in dialog"
          >
            Close
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="banner banner--error" role="alert">
              <strong>Error:</strong> {error}
            </div>
          )}

          <div className="field">
            <label className="field__label" htmlFor="signin-identifier">
              Name or Email
            </label>
            <input
              id="signin-identifier"
              className="field__input"
              type="text"
              autoComplete="username"
              value={nameOrMail}
              onChange={(e) => setNameOrMail(e.target.value)}
              placeholder="alex@example.com or Alex"
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="signin-password">
              Password
            </label>
            <input
              id="signin-password"
              className="field__input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="button button--full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
