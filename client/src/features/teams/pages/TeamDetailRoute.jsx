import { useAuth } from '../../auth/AuthContext.jsx';
import { PublicTeamDetailPage } from '../../public/PublicTeamDetailPage.jsx';
import { TeamDetailPage } from './TeamDetailPage.jsx';

export function TeamDetailRoute() {
  const { user } = useAuth();
  if (['admin', 'coordinator'].includes(user?.role)) {
    return <TeamDetailPage showRoleNavigation={false} />;
  }
  return <PublicTeamDetailPage />;
}
