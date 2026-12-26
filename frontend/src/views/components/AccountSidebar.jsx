import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SkeletonRows } from './SkeletonBlock';

export function AccountSidebar({ account, topLinks, loading, error, onSignOut }) {
  const [open, setOpen] = useState(false);

  const initials = account?.fullName
    ? account.fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
    : '?';

  return (
    <>
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close account sidebar' : 'Open account sidebar'}
        aria-expanded={open}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
      </button>

      {open && (
        <div
          className="sidebar-backdrop"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`right-sidebar ${open ? 'right-sidebar--open' : ''}`}
        aria-label="Account details and top links"
      >
        <div className="right-sidebar__header">
          <div className="account-badge">
            <div className="account-badge__circle" aria-hidden="true">
              {initials}
            </div>
            <div className="account-badge__info">
              <div className="account-badge__name">
                {account ? account.fullName : 'Guest'}
              </div>
              <div className="account-badge__mail">
                {account ? account.email : 'Not signed in'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="button button--outline button--small"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          >
            Close
          </button>
        </div>

        <div className="right-sidebar__body">
          <p className="eyebrow">Top 5 Links</p>
          <h3>Most Used URLs</h3>

          {!account ? (
            <p className="muted">
              Sign in to view your account details and most-used shortened links.
            </p>
          ) : loading ? (
            <SkeletonRows count={5} height="3rem" />
          ) : error ? (
            <div className="banner banner--error" role="alert">
              <strong>Error:</strong> {error}
            </div>
          ) : topLinks.length === 0 ? (
            <p className="muted">
              No links yet. Create your first shortened link on the Home page.
            </p>
          ) : (
            <ul className="top-links">
              {topLinks.map((link) => (
                <li key={link.urlId} className="top-links__item">
                  <div className="top-links__row">
                    <a
                      href={`/${encodeURIComponent(link.encodedCode)}`}
                      className="top-links__code mono"
                    >
                      /{link.encodedCode}
                    </a>
                    <span className="top-links__count">
                      {link.counter} {link.counter === 1 ? 'click' : 'clicks'}
                    </span>
                  </div>
                  <div className="top-links__orig" title={link.url}>
                    {link.url}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="right-sidebar__footer">
          {account ? (
            <>
              <Link
                to="/links"
                className="button button--full"
                onClick={() => setOpen(false)}
              >
                Show all Links
              </Link>
              <button
                type="button"
                className="button button--outline button--full"
                onClick={() => {
                  setOpen(false);
                  onSignOut();
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="button button--full"
              onClick={() => setOpen(false)}
            >
              Sign up / Sign in
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
