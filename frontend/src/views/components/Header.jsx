import { Link, useLocation } from 'react-router-dom';

export function Header({ account, heartbeatStatus, onSignOut }) {
  const location = useLocation();

  const heartbeatLabel =
    heartbeatStatus === 'online'
      ? 'API Ready'
      : heartbeatStatus === 'warming'
        ? 'Waking Server'
        : 'API Offline';

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand">
          <span>ZappyLink</span>
          <span className="brand__dot">.io</span>
        </Link>

        <nav className="site-nav" aria-label="Primary navigation">
          <span className="heartbeat-indicator" title="Render backend wake-up heartbeat status">
            <span
              className={`heartbeat-indicator__dot ${
                heartbeatStatus === 'online'
                  ? 'heartbeat-indicator__dot--online'
                  : heartbeatStatus === 'warming'
                    ? 'heartbeat-indicator__dot--warming'
                    : ''
              }`}
              aria-hidden="true"
            />
            {heartbeatLabel}
          </span>

          <Link
            to="/"
            className={`site-nav__link ${
              location.pathname === '/' ? 'site-nav__link--active' : ''
            }`}
          >
            Shorten
          </Link>

          {account ? (
            <>
              <Link
                to="/links"
                className={`site-nav__link ${
                  location.pathname === '/links' ? 'site-nav__link--active' : ''
                }`}
              >
                All Links
              </Link>
              <button type="button" className="link-button" onClick={onSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className={`site-nav__link ${
                location.pathname === '/auth' ? 'site-nav__link--active' : ''
              }`}
            >
              Sign up / Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
