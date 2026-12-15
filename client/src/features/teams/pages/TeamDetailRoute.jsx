import { useAuth } from '../../auth/AuthContext.jsx';
import { PublicTeamDetailPage } from '../../public/PublicTeamDetailPage.jsx';
import { PublicTournamentsPage } from '../../public/PublicTournamentsPage.jsx';
import { PublicTournamentDetailPage } from '../../public/PublicTournamentDetailPage.jsx';
import { PublicVenuesPage } from '../../public/PublicVenuesPage.jsx';
import { TournamentDetailPage } from '../../tournaments/pages/TournamentDetailPage.jsx';
import { TournamentsPage } from '../../tournaments/pages/TournamentsPage.jsx';
import { VenuesPage } from '../../venues/pages/VenuesPage.jsx';
import { TeamDetailPage } from './TeamDetailPage.jsx';

function isManager(role) {
  return ['admin', 'coordinator'].includes(role);
}

export function TeamDetailRoute() {
  const { user } = useAuth();
  return isManager(user?.role)
    ? <TeamDetailPage showRoleNavigation={false} />
    : <PublicTeamDetailPage />;
}

export function TournamentsRoute() {
  const { user } = useAuth();
  return isManager(user?.role)
    ? <TournamentsPage showRoleNavigation={false} />
    : <PublicTournamentsPage />;
}

export function TournamentDetailRoute() {
  const { user } = useAuth();
  return isManager(user?.role)
    ? <TournamentDetailPage showRoleNavigation={false} />
    : <PublicTournamentDetailPage />;
}

export function VenuesRoute() {
  const { user } = useAuth();
  return isManager(user?.role)
    ? <VenuesPage showRoleNavigation={false} />
    : <PublicVenuesPage />;
}
