import { useState } from 'react';

export function ShortLinkResult({ link }) {
  const [copied, setCopied] = useState(false);

  if (!link) return null;

  const shortUrl = `${window.location.origin}/${encodeURIComponent(link.encodedCode)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="result-box" aria-live="polite">
      <div className="result-box__top">
        <div>
          <p className="eyebrow">Shortened URL Ready</p>
          <a href={shortUrl} className="result-box__short mono">
            {shortUrl}
          </a>
        </div>
        <button type="button" className="button button--outline button--small" onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="result-box__meta">
        <div>
          <span className="spec-list__key">Original</span>
          <div className="muted" style={{ wordBreak: 'break-all' }}>
            {link.url}
          </div>
        </div>
        <div>
          <span className="spec-list__key">Encoding</span>
          <div>{link.encodingTech}</div>
        </div>
        <div>
          <span className="spec-list__key">Clicks</span>
          <div>{link.counter}</div>
        </div>
      </div>
    </section>
  );
}
