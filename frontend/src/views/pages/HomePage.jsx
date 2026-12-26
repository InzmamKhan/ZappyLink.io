import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../controllers/useAuth.jsx';
import { useLinkShortener, useTopLinks } from '../../controllers/useLinks';
import { AccountSidebar } from '../components/AccountSidebar';
import { LinkForm } from '../components/LinkForm';
import { ShortLinkResult } from '../components/ShortLinkResult';
import { SkeletonRows } from '../components/SkeletonBlock';

export function HomePage() {
  const { account, authLoading, signOut } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Support legacy query-param redirect: /?encodedurl=<code>
  useEffect(() => {
    const encodedParam = searchParams.get('encodedurl');
    if (encodedParam && encodedParam.trim()) {
      navigate(`/${encodeURIComponent(encodedParam.trim())}`, { replace: true });
    }
  }, [searchParams, navigate]);

  const { topLinks, loading: topLoading, error: topError, refresh: refreshTop } =
    useTopLinks(account);

  const { latestLink, submitting, error: shortenError, shorten } = useLinkShortener(() => {
    refreshTop();
  });

  return (
    <>
      <AccountSidebar
        account={account}
        topLinks={topLinks}
        loading={topLoading}
        error={topError}
        onSignOut={signOut}
      />

      <main className="grid grid--no-border">
        <div className="main">
          <p className="eyebrow">URL Shortener &amp; Rate Limiter</p>
          <h1>Precision links, protected at the edge.</h1>
          <p className="lead">
            Convert long URLs into compact codes using Base62, Base64, Base58, or Base85. Every
            request passes through an in-memory Caffeine rate limiter before reaching the database.
          </p>

          {authLoading ? (
            <div className="panel">
              <SkeletonRows count={3} height="2.75rem" />
            </div>
          ) : !account ? (
            <div className="panel form-stack">
              <div className="banner">
                <strong>Sign in required to create links.</strong> You can still open any existing
                shortened ZappyLink URL directly without signing in.
              </div>
              <div>
                <Link to="/auth" className="button">
                  Sign up / Sign in
                </Link>
              </div>
            </div>
          ) : (
            <>
              <LinkForm
                onShorten={shorten}
                submitting={submitting}
                error={shortenError}
                disabled={false}
              />
              <ShortLinkResult link={latestLink} />
            </>
          )}
        </div>

        <aside className="aside">
          <p className="eyebrow">System Summary</p>
          <h3>Encoding &amp; Traffic Limits</h3>
          <ul className="spec-list">
            <li className="spec-list__item">
              <span className="spec-list__key">Default Base</span>
              <span>Base62</span>
            </li>
            <li className="spec-list__item">
              <span className="spec-list__key">Options</span>
              <span>62 · 64 · 58 · 85</span>
            </li>
            <li className="spec-list__item">
              <span className="spec-list__key">Rate Limit</span>
              <span>60 req / min / IP</span>
            </li>
            <li className="spec-list__item">
              <span className="spec-list__key">Limiter Engine</span>
              <span>Java Caffeine</span>
            </li>
            <li className="spec-list__item">
              <span className="spec-list__key">Account</span>
              <span>{account ? account.fullName : 'Guest'}</span>
            </li>
          </ul>
        </aside>
      </main>
    </>
  );
}
