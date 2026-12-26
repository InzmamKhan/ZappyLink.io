import { useState } from 'react';
import { ENCODING_OPTIONS } from '../../models/linkModel';

export function LinkForm({ onShorten, submitting, error, disabled }) {
  const [url, setUrl] = useState('');
  const [encodingTech, setEncodingTech] = useState('Base62');
  const [localError, setLocalError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setLocalError('');

    if (!url.trim()) {
      setLocalError('Please enter a link to shorten.');
      return;
    }

    try {
      await onShorten({ url, encodingTech });
      setUrl('');
    } catch {
      // Error message is surfaced via the error prop from the controller
    }
  }

  return (
    <form className="panel form-stack" onSubmit={handleSubmit} noValidate>
      {(localError || error) && (
        <div className="banner banner--error" role="alert">
          <strong>Error:</strong> {localError || error}
        </div>
      )}

      <div className="form-row">
        <div className="field">
          <label className="field__label" htmlFor="your-link">
            Your Link
          </label>
          <input
            id="your-link"
            className="field__input"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/very/long/path"
            disabled={disabled || submitting}
            required
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="encoding-tech">
            Encoding Technique
          </label>
          <select
            id="encoding-tech"
            className="field__select"
            value={encodingTech}
            onChange={(e) => setEncodingTech(e.target.value)}
            disabled={disabled || submitting}
          >
            {ENCODING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <button type="submit" className="button" disabled={disabled || submitting}>
          {submitting ? 'Generating...' : 'Shorten Link'}
        </button>
      </div>
    </form>
  );
}
