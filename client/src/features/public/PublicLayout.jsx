import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import logoUrl from '../../assets/kkw-logo.png';

const homes = {
  admin: ['/dashboard/admin', 'Admin home'],
  coordinator: ['/dashboard/coordinator', 'Coordinator home'],
  player: ['/dashboard/player', 'Player home'],
  viewer: ['/dashboard/viewer', 'Viewer home'],
};

export function PublicLayout({ children }) {
  const { user } = useAuth();
  const home = homes[user?.role];
  return (
    <div className="min-h-screen bg-surface text-ink">
      <header className="bg-navy text-white">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8"
        >
          <Link className="flex min-h-11 items-center gap-3" to="/">
            <span className="grid h-11 w-16 place-items-center rounded-lg bg-card p-1">
              <img
                className="max-h-full max-w-full object-contain"
                src={logoUrl}
                alt="Karmaveer Kakasaheb Wagh Education Society logo"
              />
            </span>
            <span className="font-display text-2xl font-extrabold uppercase">
              Sports Portal
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <NavLink to="/" end className="min-h-11 content-center">
              Home
            </NavLink>
            <NavLink to="/tournaments" className="min-h-11 content-center">
              Tournaments
            </NavLink>
            <span
              aria-label="Live scores, Phase 2"
              className="min-h-11 content-center text-muted-dark"
            >
              Live scores
            </span>
            <span
              aria-label="Standings, Phase 2"
              className="min-h-11 content-center text-muted-dark"
            >
              Standings
            </span>
          </div>
          <div className="flex items-center gap-2">
            {user ? (
              <Link
                className="min-h-11 content-center rounded-lg border border-muted-dark px-4"
                to={home?.[0] ?? '/dashboard'}
              >
                {home?.[1] ?? 'Home'}
              </Link>
            ) : (
              <>
                <Link
                  className="min-h-11 content-center rounded-lg border border-white px-4 font-semibold"
                  to="/login"
                >
                  Log in
                </Link>
                <Link
                  className="min-h-11 content-center rounded-lg bg-lime px-4 font-semibold text-navy hover:bg-lime-hover"
                  to="/register"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>
      {children ?? <Outlet />}
    </div>
  );
}
