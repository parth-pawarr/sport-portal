import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '../features/auth/AuthContext.jsx';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute.jsx';
import { DashboardPage } from '../features/auth/pages/DashboardPage.jsx';
import { LoginPage } from '../features/auth/pages/LoginPage.jsx';
import { RegisterPage } from '../features/auth/pages/RegisterPage.jsx';
import { PlayerProfilePage } from '../features/players/pages/PlayerProfilePage.jsx';
import { PlayersListPage } from '../features/players/pages/PlayersListPage.jsx';
import { PlayerDetailPage } from '../features/players/pages/PlayerDetailPage.jsx';
import { SportsPage } from '../features/sports/pages/SportsPage.jsx';
import { TeamsPage } from '../features/teams/pages/TeamsPage.jsx';
import { TournamentFormPage } from '../features/tournaments/pages/TournamentFormPage.jsx';
import {
  TeamDetailRoute,
  TournamentDetailRoute,
  TournamentsRoute,
  VenuesRoute,
} from '../features/teams/pages/TeamDetailRoute.jsx';
import { PublicLayout } from '../features/public/PublicLayout.jsx';
import { PublicHomePage } from '../features/public/PublicHomePage.jsx';
import { PublicLiveMatchesPage } from '../features/public/PublicLiveMatchesPage.jsx';
import { PublicLiveMatchDetailPage } from '../features/public/PublicLiveMatchDetailPage.jsx';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { MatchPage } from '../features/matches/pages/MatchPage.jsx';
import { AnalyticsPage } from '../features/analytics/AnalyticsPage.jsx';
import { AnnouncementsPage } from '../features/announcements/AnnouncementsPage.jsx';
import { CertificatesPage } from '../features/certificates/CertificatesPage.jsx';
import { ReportsPage } from '../features/reports/ReportsPage.jsx';

function RoleAwareLayout({ children }) {
  const { user } = useAuth();
  return user.role === 'viewer' ? (
    <PublicLayout>{children}</PublicLayout>
  ) : (
    <AppLayout>{children}</AppLayout>
  );
}

function appPage(roles, page) {
  return (
    <ProtectedRoute roles={roles}>
      <RoleAwareLayout>{page}</RoleAwareLayout>
    </ProtectedRoute>
  );
}

const rolePaths = {
  admin: '/dashboard/admin',
  coordinator: '/dashboard/coordinator',
  player: '/dashboard/player',
  viewer: '/dashboard/viewer',
};

function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={rolePaths[user.role] ?? '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<PublicHomePage />} />
            <Route path="/tournaments" element={<TournamentsRoute />} />
            <Route
              path="/tournaments/:id"
              element={<TournamentDetailRoute />}
            />
            <Route path="/teams/:id" element={<TeamDetailRoute />} />
            <Route path="/venues" element={<VenuesRoute />} />
            <Route path="/live" element={<PublicLiveMatchesPage />} />
            <Route
              path="/matches/:id/live"
              element={<PublicLiveMatchDetailPage />}
            />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={appPage(['admin'], <DashboardPage />)}
          />
          <Route
            path="/dashboard/coordinator"
            element={appPage(['coordinator'], <DashboardPage />)}
          />
          <Route
            path="/dashboard/player"
            element={appPage(['player'], <DashboardPage />)}
          />
          <Route
            path="/dashboard/viewer"
            element={appPage(['viewer'], <DashboardPage />)}
          />
          <Route
            path="/players/me"
            element={appPage(['player'], <PlayerProfilePage />)}
          />
          <Route
            path="/players"
            element={appPage(['admin', 'coordinator'], <PlayersListPage />)}
          />
          <Route
            path="/players/:id"
            element={appPage(
              ['admin', 'coordinator', 'player'],
              <PlayerDetailPage />,
            )}
          />
          <Route path="/sports" element={appPage(['admin'], <SportsPage />)} />
          <Route
            path="/teams"
            element={appPage(
              ['admin', 'coordinator', 'player', 'viewer'],
              <TeamsPage />,
            )}
          />
          <Route
            path="/tournaments/new"
            element={appPage(['admin', 'coordinator'], <TournamentFormPage />)}
          />
          <Route
            path="/matches/:id"
            element={appPage(
              ['admin', 'coordinator', 'player', 'viewer'],
              <MatchPage />,
            )}
          />
          <Route
            path="/analytics"
            element={appPage(['player'], <AnalyticsPage />)}
          />
          <Route
            path="/announcements"
            element={appPage(
              ['admin', 'coordinator', 'player', 'viewer'],
              <AnnouncementsPage />,
            )}
          />
          <Route
            path="/certificates"
            element={appPage(['admin', 'player'], <CertificatesPage />)}
          />
          <Route
            path="/reports"
            element={appPage(['admin'], <ReportsPage />)}
          />
          <Route
            path="/tournaments/:id/edit"
            element={appPage(['admin', 'coordinator'], <TournamentFormPage />)}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
