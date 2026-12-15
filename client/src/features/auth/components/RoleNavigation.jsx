import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { useAuth } from '../AuthContext.jsx';

const roleLinks = {
  admin: { label: 'Admin home', path: '/dashboard/admin' },
  coordinator: { label: 'Coordinator home', path: '/dashboard/coordinator' },
  player: { label: 'Player home', path: '/dashboard/player' },
  viewer: { label: 'Viewer home', path: '/dashboard/viewer' },
};

const moduleLinks = {
  admin: [
    { label: 'Players', path: '/players' },
    { label: 'Sports', path: '/sports' },
    { label: 'Teams', path: '/teams' },
    { label: 'Venues', path: '/venues' },
    { label: 'Tournaments', path: '/tournaments' },
  ],
  coordinator: [
    { label: 'Players', path: '/players' },
    { label: 'Teams', path: '/teams' },
    { label: 'Venues', path: '/venues' },
    { label: 'Tournaments', path: '/tournaments' },
  ],
  player: [
    { label: 'My profile', path: '/players/me' },
    { label: 'Teams', path: '/teams' },
    { label: 'Venues', path: '/venues' },
    { label: 'Tournaments', path: '/tournaments' },
  ],
  viewer: [
    { label: 'Teams', path: '/teams' },
    { label: 'Venues', path: '/venues' },
    { label: 'Tournaments', path: '/tournaments' },
  ],
};

export function RoleNavigation() {
  const { user, logout } = useAuth();
  const link = roleLinks[user.role];

  return (
    <nav
      aria-label="Main navigation"
      className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4"
    >
      <Link
        className="font-semibold text-brand-700 hover:text-brand-600"
        to={link.path}
      >
        {link.label}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        {moduleLinks[user.role]?.map((item) => (
          <Link
            key={item.path}
            className="text-sm text-brand-700 underline"
            to={item.path}
          >
            {item.label}
          </Link>
        ))}
        <span className="text-sm capitalize text-slate-600">{user.role}</span>
        <Button variant="secondary" onClick={logout}>
          Sign out
        </Button>
      </div>
    </nav>
  );
}
