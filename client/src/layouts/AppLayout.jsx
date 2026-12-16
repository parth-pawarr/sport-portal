import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { AppBrand } from './AppBrand.jsx';
import { AppNavigation } from './AppNavigation.jsx';
const titles = {
  '/dashboard/admin': 'Admin dashboard',
  '/dashboard/coordinator': 'Coordinator dashboard',
  '/dashboard/player': 'Player home',
  '/dashboard/viewer': 'Viewer home',
  '/tournaments': 'Tournaments',
  '/teams': 'Teams',
  '/players': 'Players',
  '/players/me': 'My profile',
  '/sports': 'Sports',
  '/venues': 'Venues',
};

export function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const drawer = useRef(null);
  const location = useLocation();
  const title =
    titles[location.pathname] ??
    (location.pathname.includes('/tournaments/')
      ? 'Tournament details'
      : location.pathname.includes('/teams/')
        ? 'Team details'
        : 'Sports Portal');

  function closeDrawer() {
    setOpen(false);
    menuButton.current?.focus();
  }

  useEffect(() => {
    if (!open) return undefined;
    drawer.current?.querySelector('a, button')?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
      if (event.key === 'Tab') {
        const items = [...drawer.current.querySelectorAll('a, button')];
        if (event.shiftKey && document.activeElement === items[0]) {
          event.preventDefault();
          items.at(-1)?.focus();
        }
        if (!event.shiftKey && document.activeElement === items.at(-1)) {
          event.preventDefault();
          items[0]?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  return (
    <div className="min-h-screen bg-surface lg:pl-[260px]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col bg-navy p-5 lg:flex">
        <div className="mt-10 flex flex-1 flex-col">
          <AppBrand />
          <div className="mt-10 flex flex-1 flex-col">
            <AppNavigation user={user} onLogout={logout} />
          </div>
        </div>
      </aside>
      <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-line bg-card px-4 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            ref={menuButton}
            aria-label="Open navigation menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="min-h-11 min-w-11 rounded-lg border border-line text-xl lg:hidden"
          >
            ☰
          </button>
          <h1 className="text-2xl text-ink sm:text-3xl">{title}</h1>
        </div>
        <button
          type="button"
          aria-label="Notifications"
          className="min-h-11 min-w-11 rounded-full border border-line text-xl text-ink"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="mx-auto h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </header>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-navy/60 lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDrawer();
          }}
        >
          <section
            ref={drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Application menu"
            className="flex h-full w-[min(85vw,320px)] flex-col bg-navy p-5"
          >
            <div className="mb-8 flex items-center justify-between">
              <AppBrand />
              <button
                aria-label="Close navigation menu"
                onClick={() => {
                  closeDrawer();
                }}
                className="min-h-11 min-w-11 rounded-lg text-white"
              >
                ×
              </button>
            </div>
            <div className="flex flex-1 flex-col">
              <AppNavigation
                user={user}
                onLogout={logout}
                onSelect={closeDrawer}
              />
            </div>
          </section>
        </div>
      )}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {children ?? <Outlet />}
      </div>
    </div>
  );
}
