import { NavLink } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';

const links = {
  admin: [
    ['Dashboard', '/dashboard/admin'],
    ['Tournaments', '/tournaments'],
    ['Teams', '/teams'],
    ['Players', '/players'],
    ['Sports', '/sports'],
    ['Venues', '/venues'],
  ],
  coordinator: [
    ['Dashboard', '/dashboard/coordinator'],
    ['Tournaments', '/tournaments'],
    ['Teams', '/teams'],
    ['Players', '/players'],
    ['Venues', '/venues'],
  ],
  player: [
    ['Dashboard', '/dashboard/player'],
    ['Tournaments', '/tournaments'],
    ['Teams', '/teams'],
    ['My profile', '/players/me'],
  ],
};

export function AppNavigation({ user, onLogout, onSelect }) {
  const role = user?.role ?? 'viewer';
  return (
    <>
      <nav aria-label="Application navigation" className="grid gap-2">
        {(links[role] ?? []).map(([label, href]) => (
          <NavLink
            key={href}
            to={href}
            onClick={onSelect}
            className={({ isActive }) =>
              `flex min-h-11 items-center rounded-lg px-4 font-semibold ${isActive ? 'bg-lime text-navy' : 'text-muted-dark-light hover:bg-navy-3'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto border-t border-navy-3 pt-5">
        <p className="rounded-lg bg-navy-2 px-3 py-3 text-sm text-white">
          {user?.name
            ?.split(/\s+/)
            .map((part) => part[0])
            .join('')
            .slice(0, 2)}{' '}
          · <span className="capitalize">{role}</span>
        </p>
        <Button
          className="mt-3 w-full"
          variant="outline"
          onClick={() => {
            onLogout();
            onSelect?.();
          }}
        >
          Sign out
        </Button>
      </div>
    </>
  );
}
