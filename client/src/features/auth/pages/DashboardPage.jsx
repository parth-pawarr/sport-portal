import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui/Card.jsx';
import { RoleNavigation } from '../components/RoleNavigation.jsx';
import { useAuth } from '../AuthContext.jsx';
import { getMyProfile, isMyProfileMissing } from '../../players/api.js';
import { getMySports } from '../../sports/api.js';
import { getApiError } from '../../../lib/http.js';
import { Button } from '../../../components/ui/Button.jsx';
import { MyTeamsSection } from '../../teams/components/MyTeamsSection.jsx';

const roleTitles = {
  admin: 'Admin home',
  coordinator: 'Coordinator home',
  player: 'Player home',
  viewer: 'Viewer home',
};

export function DashboardPage() {
  const { user } = useAuth();
  const [profileState, setProfileState] = useState('loading');
  const [profile, setProfile] = useState(null);
  const [sports, setSports] = useState([]);
  const [profileError, setProfileError] = useState('');

  async function loadProfile() {
    setProfileState('loading');
    setProfileError('');
    try {
      const result = await getMyProfile();
      const preferences = await getMySports();
      setProfile(result);
      setSports(preferences);
      setProfileState('complete');
    } catch (error) {
      setProfile(null);
      if (isMyProfileMissing(error)) setProfileState('missing');
      else {
        setProfileError(getApiError(error).message);
        setProfileState('error');
      }
    }
  }

  useEffect(() => {
    if (user.role === 'player') loadProfile();
  }, [user]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Card>
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold capitalize text-ink">
          {roleTitles[user.role]}
        </h1>
        <p className="mt-2 text-slate-600">Signed in as {user.name}.</p>
        {user.role === 'player' && profileState === 'loading' && (
          <p className="mt-4" role="status">
            Checking your profile…
          </p>
        )}
        {user.role === 'player' && profileState === 'missing' && (
          <p className="mt-4 rounded-lg bg-amber-50 p-4 text-amber-900">
            Complete your player profile.{' '}
            <Link className="font-semibold underline" to="/players/me">
              Open profile
            </Link>
          </p>
        )}
        {user.role === 'player' && profileState === 'error' && (
          <div className="mt-4">
            <p role="alert" className="text-red-700">
              {profileError || 'Could not load your profile.'}
            </p>
            <Button className="mt-3" onClick={loadProfile}>
              Retry
            </Button>
          </div>
        )}
        {user.role === 'player' && profileState === 'complete' && profile && (
          <section
            className="mt-5 rounded-lg bg-slate-50 p-4"
            aria-label="Profile summary"
          >
            <h2 className="font-semibold text-ink">Your profile</h2>
            <p className="mt-2 text-sm text-slate-700">
              {profile.name} · {profile.enrollment_no} · {profile.department} ·
              Year {profile.year}
            </p>
            <MyTeamsSection />
            <Link
              className="mt-2 inline-block text-sm font-semibold text-brand-700 underline"
              to="/players/me"
            >
              View or edit profile
            </Link>
            <p className="mt-2 text-sm text-slate-700">
              Sports:{' '}
              {sports.length
                ? sports.map((sport) => sport.name).join(', ')
                : 'No sports selected yet.'}
            </p>
          </section>
        )}
      </Card>
    </main>
  );
}
