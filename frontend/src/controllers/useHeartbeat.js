import { useEffect, useState } from 'react';
import { sendHeartbeat } from '../models/linkModel';

/**
 * Fires an empty JSON heartbeat on initial app mount to wake up Render from cold start.
 */
export function useHeartbeat() {
  const [status, setStatus] = useState('warming');

  useEffect(() => {
    let active = true;

    sendHeartbeat()
      .then(() => {
        if (active) setStatus('online');
      })
      .catch(() => {
        if (active) setStatus('offline');
      });

    return () => {
      active = false;
    };
  }, []);

  return status;
}
