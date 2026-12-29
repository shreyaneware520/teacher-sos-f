import React from 'react';
import { api, ApiError, errorText, subscribeToData } from './api';

/** Loads one endpoint, and again whenever something is saved. A null path loads nothing. */
export function useApi<T = any>(path: string | null) {
  const [state, setState] = React.useState<{ path: string | null; data?: T; error: string }>({ path: null, error: '' });
  const [loading, setLoading] = React.useState(!!path);
  const [turn, setTurn] = React.useState(0);
  const reload = React.useCallback(() => setTurn((value) => value + 1), []);

  React.useEffect(() => subscribeToData(reload), [reload]);
  React.useEffect(() => {
    if (!path) { setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true);
    api<T>(path, { signal: controller.signal })
      .then((data) => setState({ path, data, error: '' }))
      .catch((error) => { if (!controller.signal.aborted) setState((old) => ({ path, data: old.path === path ? old.data : undefined, error: errorText(error) })); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [path, turn]);

  // Never show one page's data under another page's filters.
  const current = state.path === path;
  return { data: current ? state.data : undefined, error: current ? state.error : '', loading: loading || (!!path && !current), reload };
}

/** Runs one save at a time and keeps its error for the form. */
export function useAction() {
  const [busy, setBusy] = React.useState('');
  const [error, setError] = React.useState('');
  const run = React.useCallback(async (action: () => Promise<unknown>, name = 'save') => {
    setError('');
    setBusy(name);
    try { await action(); return true; } catch (e) { setError(errorText(e)); return false; } finally { setBusy(''); }
  }, []);
  return { busy, error, setError, run };
}

export function useDebounced<T>(value: T, delay = 300) {
  const [settled, setSettled] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

export function useMediaQuery(query: string) {
  return React.useSyncExternalStore(
    (notify) => { const list = window.matchMedia(query); list.addEventListener('change', notify); return () => list.removeEventListener('change', notify); },
    () => window.matchMedia(query).matches
  );
}

export type LiveEvent = {
  id: string; teacher_key: string; teacher_name: string; teacher_id: string; teacher_email: string | null; attendance_type: 'Check-In' | 'Check-Out';
  photo_url: string | null; storage_path: string | null; upload_status: 'Uploaded' | 'Unavailable';
  photo_link_status: 'Available' | 'Unavailable' | 'Not stored'; record_sync_status: 'Synced';
  latitude: number; longitude: number; address: string; captured_at: string; submitted_at: string; attendance_status: string;
};
export type LiveData = {
  date: string; summary: { totalTeachers: number; present: number; absent: number; notMarked: number };
  teachers: { id: string; name: string; employee_id: string; status: string | null; check_in_time: string | null; check_out_time: string | null; method: string | null }[];
  events: LiveEvent[];
};

const POLL_MS = 5_000;
const MAX_WAIT_MS = 60_000;
// Photo links last 24 hours, so a page left open must fetch new ones before then.
const LINK_LIFE_MS = 12 * 3_600_000;

/** Staff attendance that updates by itself. Stops while the tab is hidden and slows down when the server fails. */
export function useLiveAttendance(limit: number, date = '') {
  const [data, setData] = React.useState<LiveData>();
  const [lastSync, setLastSync] = React.useState<string>();
  const [error, setError] = React.useState('');
  const [fresh, setFresh] = React.useState<Set<string>>(new Set());
  const refresh = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    let version = '';
    let fullAt = 0;
    let wait = POLL_MS;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let known: Set<string> | undefined;
    const controller = new AbortController();
    const photos = new Map<string, { url: string; at: number }>();
    let running = false;
    setData(undefined);
    setFresh(new Set());

    const poll = async () => {
      if (running) return;
      running = true;
      clearTimeout(timer);
      try {
        const query = new URLSearchParams({ limit: String(limit) });
        if (date) query.set('date', date);
        if (version && Date.now() - fullAt < LINK_LIFE_MS) query.set('version', version);
        const next = await api<LiveData & { unchanged?: true; version: string; serverTime: string }>(`/admin/attendance/live?${query}`, { signal: controller.signal });
        if (!next.unchanged) {
          fullAt = Date.now();
          // Keep a working link, so the browser does not download the same photo again.
          const events = next.events.map((event) => {
            const old = photos.get(event.id);
            if (event.photo_url && old && fullAt - old.at < LINK_LIFE_MS) return { ...event, photo_url: old.url };
            if (event.photo_url) photos.set(event.id, { url: event.photo_url, at: fullAt });
            return event;
          });
          const seen = known;
          if (seen) setFresh((current) => new Set([...current, ...events.filter((event) => !seen.has(event.id)).map((event) => event.id)]));
          known = new Set([...(seen || []), ...events.map((event) => event.id)]);
          setData({ ...next, events });
          // A photo that could not be linked is asked for again on the next poll.
          version = events.some((event) => !event.photo_url) ? '' : next.version;
        }
        setLastSync(next.serverTime);
        setError('');
        wait = POLL_MS;
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(errorText(e));
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return;
        wait = Math.min(wait * 2, MAX_WAIT_MS);
      } finally {
        running = false;
      }
      if (!document.hidden && !controller.signal.aborted) timer = setTimeout(poll, wait);
    };
    const onVisible = () => { if (document.hidden) clearTimeout(timer); else void poll(); };
    refresh.current = () => void poll();
    document.addEventListener('visibilitychange', onVisible);
    void poll();
    return () => { controller.abort(); clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [limit, date]);

  return { data, lastSync, error, fresh, reload: () => refresh.current() };
}
