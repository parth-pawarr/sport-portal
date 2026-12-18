import { useEffect, useState } from 'react';
import { Card } from '../../../components/ui/Card.jsx';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { getApiError } from '../../../lib/http.js';
import { Button } from '../../../components/ui/Button.jsx';
import { getMyProfile, isMyProfileMissing, saveMyProfile } from '../api.js';
import { PlayerForm } from '../components/PlayerForm.jsx';
import { SportPreferences } from '../../sports/components/SportPreferences.jsx';
import { StatusPill } from '../../../components/ui/StatusPill.jsx';

export function PlayerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function loadProfile() {
    setLoadState('loading');
    setError('');
    try {
      setProfile(await getMyProfile());
      setLoadState('ready');
    } catch (reason) {
      if (isMyProfileMissing(reason)) {
        setProfile(null);
        setLoadState('missing');
      } else {
        setLoadState('error');
        setError(getApiError(reason).message);
      }
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function submit(values) {
    setError('');
    setSaved(false);
    try {
      setProfile(await saveMyProfile(values));
      setLoadState('ready');
      setSaved(true);
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <Card>
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold text-ink">My player profile</h1>
        {loadState === 'loading' ? (
          <p role="status" className="mt-5">
            Loading profile…
          </p>
        ) : loadState === 'error' ? (
          <div className="mt-5">
            <p role="alert" className="text-red-700">
              {error}
            </p>
            <Button className="mt-3" onClick={loadProfile}>
              Retry
            </Button>
          </div>
        ) : (
          <>
            {loadState === 'missing' && (
              <p className="mt-3 text-muted">
                Complete your profile to get started.
              </p>
            )}
            {loadState === 'ready' && profile && (
              <p className="mt-3 text-muted">
                Your contact details are private to you and portal staff.
              </p>
            )}
            {error && (
              <p role="alert" className="mt-3 text-red-700">
                {error}
              </p>
            )}
            {saved && (
              <p role="status" className="mt-3 text-green-700">
                Profile saved.
              </p>
            )}
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
              <div>
                <PlayerForm
                  key={profile?.id ?? 'new'}
                  initialValues={profile ?? undefined}
                  onSubmit={submit}
                  submitLabel={profile ? 'Update profile' : 'Create profile'}
                />
              </div>
              <aside
                className="h-fit rounded-xl border border-line bg-surface p-5"
                aria-label="Profile summary"
              >
                <div className="grid h-16 w-16 place-items-center rounded-full bg-navy font-display text-3xl font-extrabold text-lime">
                  {(profile?.name ?? 'Player')
                    .split(/\s+/)
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <h2 className="mt-4 text-3xl">
                  {profile?.name ?? 'Your profile'}
                </h2>
                <p className="mt-4 text-sm font-semibold text-muted">
                  Profile status
                </p>
                <StatusPill
                  status={
                    profile?.approval_status ??
                    profile?.status ??
                    (profile ? 'complete' : 'incomplete')
                  }
                />
              </aside>
              {loadState === 'ready' && profile && (
                <div className="lg:col-span-2">
                  <SportPreferences />
                </div>
              )}
            </div>
          </>
        )}
      </Card>
    </main>
  );
}
