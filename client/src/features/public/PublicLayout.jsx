import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

const homes = {
  admin: ['/dashboard/admin', 'Admin home'],
  coordinator: ['/dashboard/coordinator', 'Coordinator home'],
  player: ['/dashboard/player', 'Player home'],
  viewer: ['/dashboard/viewer', 'Viewer home'],
};

export function PublicLayout() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50 text-ink">
      <header className="border-b border-slate-200 bg-white">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <Link className="mr-auto font-bold text-brand-700" to="/">K.K. Wagh Sports</Link>
          {user ? <Link to={homes[user.role]?.[0] ?? '/dashboard'}>{homes[user.role]?.[1] ?? 'Home'}</Link> : <Link to="/">Home</Link>}
          <Link to="/tournaments">Tournaments</Link>
          <Link to="/venues">Venues</Link>
          {!user && <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
