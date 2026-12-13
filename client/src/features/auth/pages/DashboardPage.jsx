import { Card } from '../../../components/ui/Card.jsx';
import { RoleNavigation } from '../components/RoleNavigation.jsx';
import { useAuth } from '../AuthContext.jsx';

const roleTitles = {
  admin: 'Admin home',
  coordinator: 'Coordinator home',
  player: 'Player home',
  viewer: 'Viewer home',
};

export function DashboardPage() {
  const { user } = useAuth();
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Card>
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold capitalize text-ink">{roleTitles[user.role]}</h1>
        <p className="mt-2 text-slate-600">Signed in as {user.name}.</p>
      </Card>
    </main>
  );
}
