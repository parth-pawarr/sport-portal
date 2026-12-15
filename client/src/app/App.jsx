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
            <Route path="/tournaments/:id" element={<TournamentDetailRoute />} />
            <Route path="/teams/:id" element={<TeamDetailRoute />} />
            <Route path="/venues" element={<VenuesRoute />} />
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
            element={
              <ProtectedRoute roles={['admin']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/coordinator"
            element={
              <ProtectedRoute roles={['coordinator']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/player"
            element={
              <ProtectedRoute roles={['player']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/viewer"
            element={
              <ProtectedRoute roles={['viewer']}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/players/me"
            element={
              <ProtectedRoute roles={['player']}>
                <PlayerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/players"
            element={
              <ProtectedRoute roles={['admin', 'coordinator']}>
                <PlayersListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/players/:id"
            element={
              <ProtectedRoute roles={['admin', 'coordinator', 'player']}>
                <PlayerDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sports"
            element={
              <ProtectedRoute roles={['admin']}>
                <SportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teams"
            element={
              <ProtectedRoute
                roles={['admin', 'coordinator', 'player', 'viewer']}
              >
                <TeamsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tournaments/new"
            element={
              <ProtectedRoute roles={['admin', 'coordinator']}>
                <TournamentFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tournaments/:id/edit"
            element={
              <ProtectedRoute roles={['admin', 'coordinator']}>
                <TournamentFormPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
