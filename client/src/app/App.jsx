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
import { TeamDetailPage } from '../features/teams/pages/TeamDetailPage.jsx';
import { VenuesPage } from '../features/venues/pages/VenuesPage.jsx';
import { TournamentsPage } from '../features/tournaments/pages/TournamentsPage.jsx';
import { TournamentFormPage } from '../features/tournaments/pages/TournamentFormPage.jsx';
import { TournamentDetailPage } from '../features/tournaments/pages/TournamentDetailPage.jsx';
import { PublicLayout } from '../features/public/PublicLayout.jsx';
import { PublicHomePage } from '../features/public/PublicHomePage.jsx';
import { PublicTournamentsPage } from '../features/public/PublicTournamentsPage.jsx';
import { PublicTournamentDetailPage } from '../features/public/PublicTournamentDetailPage.jsx';
import { PublicTeamDetailPage } from '../features/public/PublicTeamDetailPage.jsx';
import { PublicVenuesPage } from '../features/public/PublicVenuesPage.jsx';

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
            <Route path="/tournaments" element={<PublicTournamentsPage />} />
            <Route path="/tournaments/:id" element={<PublicTournamentDetailPage />} />
            <Route path="/teams/:id" element={<PublicTeamDetailPage />} />
            <Route path="/venues" element={<PublicVenuesPage />} />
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
            path="/teams/:id"
            element={
              <ProtectedRoute
                roles={['admin', 'coordinator', 'player', 'viewer']}
              >
                <TeamDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/venues"
            element={
              <ProtectedRoute
                roles={['admin', 'coordinator', 'player', 'viewer']}
              >
                <VenuesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tournaments"
            element={
              <ProtectedRoute
                roles={['admin', 'coordinator', 'player', 'viewer']}
              >
                <TournamentsPage />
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
          <Route
            path="/tournaments/:id"
            element={
              <ProtectedRoute
                roles={['admin', 'coordinator', 'player', 'viewer']}
              >
                <TournamentDetailPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
