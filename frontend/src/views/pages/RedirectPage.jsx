import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { resolveEncodedLink } from '../../models/linkModel';
import { SkeletonRows } from '../components/SkeletonBlock';

export function RedirectPage() {
  const { code } = useParams();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function performRedirect() {
      try {
        const result = await resolveEncodedLink(code);
        if (active && result?.originalUrl) {
          window.location.replace(result.originalUrl);
        }
      } catch (err) {
        if (active) {
          setError(err.message || `Shortened link "/${code}" was not found.`);
        }
      }
    }

    if (code) {
      performRedirect();
    } else {
      setError('No short link code was provided.');
    }

    return () => {
      active = false;
    };
  }, [code]);

  return (
    <main className="grid grid--no-border">
      <div className="main">
        {!error ? (
          <>
            <p className="eyebrow">Redirecting</p>
            <h1>Resolving /{code}</h1>
            <p className="lead">Looking up destination URL and incrementing click count...</p>
            <SkeletonRows count={2} height="2rem" />
          </>
        ) : (
          <>
            <p className="eyebrow">Link Not Found</p>
            <h1>404</h1>
            <div className="banner banner--error" role="alert" style={{ marginBottom: '1.5rem' }}>
              <strong>Error:</strong> {error}
            </div>
            <Link to="/" className="button">
              Go to ZappyLink Home
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
