import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { getApiError } from '../../lib/http.js';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  createAnnouncement,
  listAnnouncements,
  listMyNotifications,
  markNotificationRead,
} from './api.js';

export function AnnouncementsPage() {
  const { user } = useAuth();
  const canPost = ['admin', 'coordinator'].includes(user?.role);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const [ann, notif] = await Promise.all([
        listAnnouncements(),
        listMyNotifications(),
      ]);
      setAnnouncements(ann);
      setNotifications(notif);
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (title.trim().length < 2 || body.trim().length < 5) {
      setError('Enter a title and message before posting.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await createAnnouncement({ title: title.trim(), body: body.trim() });
      setTitle('');
      setBody('');
      await load();
    } catch (reason) {
      setError(getApiError(reason).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkRead(id) {
    try {
      const updated = await markNotificationRead(id);
      setNotifications((rows) =>
        rows.map((row) => (row.id === id ? { ...row, ...updated } : row)),
      );
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <PageHeader
        title="Announcements"
        subtitle="Portal updates and personal notifications."
      />
      {canPost && (
        <Card className="mt-6 p-5">
          <h2 className="text-2xl">Post announcement</h2>
          <form className="mt-3 space-y-3" onSubmit={handleSubmit}>
            <input
              aria-label="Announcement title"
              placeholder="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="min-h-11 w-full rounded border border-input bg-card px-3"
            />
            <textarea
              aria-label="Announcement message"
              placeholder="Message"
              rows={3}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              className="w-full rounded border border-input bg-card px-3 py-2"
            />
            <Button type="submit" disabled={busy}>
              {busy ? 'Posting…' : 'Post announcement'}
            </Button>
          </form>
        </Card>
      )}
      {state === 'loading' && (
        <p className="mt-4" role="status">
          Loading announcements…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-4">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}
      {error && state === 'ready' && (
        <p className="mt-3 text-red-700" role="alert">
          {error}
        </p>
      )}
      {state === 'ready' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-2xl">Recent updates</h2>
            {!announcements.length ? (
              <div className="mt-3">
                <EmptyState title="No announcements yet" />
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {announcements.map((item) => (
                  <li key={item.id} className="py-3">
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">{item.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card className="p-5">
            <h2 className="text-2xl">My notifications</h2>
            {!notifications.length ? (
              <div className="mt-3">
                <EmptyState title="No notifications yet" />
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {notifications.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 py-3"
                  >
                    <span
                      className={item.read_at ? 'text-muted' : 'font-semibold'}
                    >
                      {item.message}
                    </span>
                    {!item.read_at && (
                      <Button
                        variant="secondary"
                        onClick={() => handleMarkRead(item.id)}
                      >
                        Mark read
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </main>
  );
}
