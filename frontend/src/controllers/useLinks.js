import { useCallback, useEffect, useState } from 'react';
import {
  createShortLink,
  deleteLink,
  fetchAllLinks,
  fetchTopLinks,
  updateLink,
} from '../models/linkModel';

export function useTopLinks(account) {
  const [topLinks, setTopLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!account) {
      setTopLinks([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await fetchTopLinks();
      setTopLinks(data || []);
    } catch (err) {
      setError(err.message || 'Unable to load top links.');
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { topLinks, loading, error, refresh };
}

export function useLinkShortener(onCreated) {
  const [latestLink, setLatestLink] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const shorten = useCallback(
    async ({ url, encodingTech }) => {
      setSubmitting(true);
      setError('');
      try {
        const created = await createShortLink({ url, encodingTech });
        setLatestLink(created);
        if (onCreated) onCreated(created);
        return created;
      } catch (err) {
        setError(err.message || 'Could not shorten link.');
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [onCreated]
  );

  return { latestLink, submitting, error, shorten };
}

export function useAllLinks(account) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [tech, setTech] = useState('ALL');

  const refresh = useCallback(async () => {
    if (!account) {
      setLinks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await fetchAllLinks({ q: query, tech });
      setLinks(data || []);
    } catch (err) {
      setError(err.message || 'Unable to load your links.');
    } finally {
      setLoading(false);
    }
  }, [account, query, tech]);

  useEffect(() => {
    const timer = setTimeout(() => {
      refresh();
    }, 180);
    return () => clearTimeout(timer);
  }, [refresh]);

  const editLink = useCallback(
    async (linkId, payload) => {
      const updated = await updateLink(linkId, payload);
      setLinks((prev) => prev.map((item) => (item.urlId === linkId ? updated : item)));
      return updated;
    },
    []
  );

  const removeLink = useCallback(async (linkId) => {
    await deleteLink(linkId);
    setLinks((prev) => prev.filter((item) => item.urlId !== linkId));
  }, []);

  return {
    links,
    loading,
    error,
    query,
    setQuery,
    tech,
    setTech,
    refresh,
    editLink,
    removeLink,
  };
}
