import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ENCODING_OPTIONS } from '../../models/linkModel';
import { useAuth } from '../../controllers/useAuth.jsx';
import { useAllLinks } from '../../controllers/useLinks';
import { SkeletonRows } from '../components/SkeletonBlock';

export function AllLinksPage() {
  const { account, authLoading } = useAuth();
  const {
    links,
    loading,
    error,
    query,
    setQuery,
    tech,
    setTech,
    editLink,
    removeLink,
  } = useAllLinks(account);

  const [copiedId, setCopiedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editUrl, setEditUrl] = useState('');
  const [editTech, setEditTech] = useState('Base62');
  const [actionError, setActionError] = useState('');
  const [savingId, setSavingId] = useState(null);

  if (authLoading) {
    return (
      <main className="grid grid--no-border">
        <div className="full">
          <SkeletonRows count={6} height="2.75rem" />
        </div>
      </main>
    );
  }

  if (!account) {
    return (
      <main className="grid grid--no-border">
        <div className="main">
          <p className="eyebrow">Restricted</p>
          <h1>All Links</h1>
          <p className="lead">Please sign in to view and manage your created links.</p>
          <Link to="/auth" className="button">
            Sign up / Sign in
          </Link>
        </div>
      </main>
    );
  }

  async function handleCopy(link) {
    const shortUrl = `${window.location.origin}/${encodeURIComponent(link.encodedCode)}`;
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(link.urlId);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setActionError('Could not copy link to clipboard.');
    }
  }

  function startEdit(link) {
    setActionError('');
    setEditingId(link.urlId);
    setEditUrl(link.url);
    setEditTech(link.encodingTech);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditUrl('');
    setActionError('');
  }

  async function saveEdit(linkId) {
    if (!editUrl.trim()) {
      setActionError('URL cannot be empty.');
      return;
    }
    setActionError('');
    setSavingId(linkId);
    try {
      await editLink(linkId, { url: editUrl, encodingTech: editTech });
      setEditingId(null);
    } catch (err) {
      setActionError(err.message || 'Failed to update link.');
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(linkId) {
    setActionError('');
    try {
      await removeLink(linkId);
    } catch (err) {
      setActionError(err.message || 'Failed to delete link.');
    }
  }

  return (
    <main className="grid grid--no-border">
      <div className="full">
        <p className="eyebrow">Link Archive</p>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <h1>All Links</h1>
            <p className="lead" style={{ marginBottom: 0 }}>
              Every shortened URL created by {account.fullName} ({account.email}).
            </p>
          </div>
          <Link to="/" className="button button--outline">
            Back to Home
          </Link>
        </div>

        {(error || actionError) && (
          <div className="banner banner--error" role="alert" style={{ marginBottom: '1.25rem' }}>
            <strong>Error:</strong> {actionError || error}
          </div>
        )}

        <div className="toolbar">
          <div className="field">
            <label className="field__label" htmlFor="search-links">
              Search
            </label>
            <input
              id="search-links"
              className="field__input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by original URL or short code..."
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="filter-tech">
              Encoding Technique
            </label>
            <select
              id="filter-tech"
              className="field__select"
              value={tech}
              onChange={(e) => setTech(e.target.value)}
            >
              <option value="ALL">All Encodings</option>
              {ENCODING_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <SkeletonRows count={5} height="3.25rem" />
        ) : links.length === 0 ? (
          <div className="panel">
            <p className="muted" style={{ margin: 0 }}>
              No links match your filter.{' '}
              <Link to="/">Create a shortened link</Link> to get started.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Original URL</th>
                  <th>Shortened URL</th>
                  <th>Clicks</th>
                  <th>Encoding</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link) => {
                  const isEditing = editingId === link.urlId;
                  const shortUrl = `${window.location.origin}/${encodeURIComponent(
                    link.encodedCode
                  )}`;

                  return (
                    <tr key={link.urlId}>
                      <td className="cell-url">
                        {isEditing ? (
                          <input
                            className="field__input"
                            type="text"
                            aria-label="Edit original URL"
                            value={editUrl}
                            onChange={(e) => setEditUrl(e.target.value)}
                          />
                        ) : (
                          <a href={link.url} target="_blank" rel="noreferrer">
                            {link.url}
                          </a>
                        )}
                      </td>

                      <td className="mono">
                        <a href={`/${encodeURIComponent(link.encodedCode)}`}>
                          /{link.encodedCode}
                        </a>
                      </td>

                      <td>
                        <strong>{link.counter}</strong>
                      </td>

                      <td>
                        {isEditing ? (
                          <select
                            className="field__select"
                            aria-label="Edit encoding technique"
                            value={editTech}
                            onChange={(e) => setEditTech(e.target.value)}
                          >
                            {ENCODING_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.value}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="badge">{link.encodingTech}</span>
                        )}
                      </td>

                      <td className="muted" style={{ whiteSpace: 'nowrap' }}>
                        {new Date(link.timestamp).toLocaleString()}
                      </td>

                      <td>
                        <div className="cell-actions">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="button button--small"
                                disabled={savingId === link.urlId}
                                onClick={() => saveEdit(link.urlId)}
                              >
                                {savingId === link.urlId ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                type="button"
                                className="button button--outline button--small"
                                onClick={cancelEdit}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="button button--outline button--small"
                                onClick={() => handleCopy(link)}
                                title={shortUrl}
                              >
                                {copiedId === link.urlId ? 'Copied' : 'Copy'}
                              </button>
                              <button
                                type="button"
                                className="button button--outline button--small"
                                onClick={() => startEdit(link)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="button button--danger button--small"
                                onClick={() => handleDelete(link.urlId)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
